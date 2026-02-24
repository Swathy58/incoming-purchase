const { z } = require('zod');
const { supabase } = require('../db/supabase');
const { HttpError } = require('../utils/httpError');

const statusEnum = z.enum(['Pending', 'Completed', 'Cancelled']);

const orderItemSchema = z.object({
  part_number: z.string().min(1),
  description: z.string().optional().nullable(),
  uom: z.string().optional().nullable(),
  location: z.string().optional().nullable(),
  quantity: z.number().positive(),
  unit_price: z.number().nonnegative(),
});

const orderSchema = z.object({
  order_id: z.string().optional(),
  customer_id: z.string().uuid(),
  po_number: z.string().optional().nullable(),
  quotation_number: z.string().optional().nullable(),
  enquiry_number: z.string().optional().nullable(),
  order_date: z.string().min(1),
  required_date: z.string().optional().nullable(),
  terms: z.string().optional().nullable(),
  special_instructions: z.string().optional().nullable(),
  status: statusEnum.optional(),
  tax: z.number().nonnegative().optional(),
  items: z.array(orderItemSchema).min(1),
});

function genOrderId() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const suffix = String(Math.floor(Math.random() * 9000) + 1000);
  return `PO-${y}${m}${day}-${suffix}`;
}

async function listOrders(req, res, next) {
  try {
    const { data, error } = await supabase
      .from('orders')
      .select('id,order_id,po_number,order_date,required_date,status,grand_total,created_at,customers(id,name)')
      .order('created_at', { ascending: false });

    if (error) throw new HttpError(500, error.message);

    const normalized = (data || []).map((o) => ({
      ...o,
      customer: o.customers ? { id: o.customers.id, name: o.customers.name } : null,
    }));

    res.json(normalized);
  } catch (err) {
    next(err);
  }
}

async function getOrder(req, res, next) {
  try {
    const id = req.params.id;
    const { data: order, error } = await supabase
      .from('orders')
      .select('*, customers(id,name)')
      .eq('id', id)
      .maybeSingle();

    if (error) throw new HttpError(500, error.message);
    if (!order) throw new HttpError(404, 'Order not found');

    const { data: items, error: itemsErr } = await supabase
      .from('order_items')
      .select('*')
      .eq('order_id', id)
      .order('id', { ascending: true });

    if (itemsErr) throw new HttpError(500, itemsErr.message);

    res.json({
      ...order,
      customer: order.customers ? { id: order.customers.id, name: order.customers.name } : null,
      items: items || [],
    });
  } catch (err) {
    next(err);
  }
}

async function createOrder(req, res, next) {
  try {
    const partsCount = await supabase.from('parts').select('*', { count: 'exact', head: true });
    if (partsCount.error) throw new HttpError(500, partsCount.error.message);
    if (!partsCount.count) throw new HttpError(400, 'Part Master is empty. Migrate Part Master before creating orders.');

    const payload = orderSchema.parse(req.body);

    const items = payload.items.map((i) => ({
      part_number: i.part_number,
      description: i.description ?? null,
      uom: i.uom ?? null,
      location: i.location ?? null,
      quantity: i.quantity,
      unit_price: i.unit_price,
      total_price: Number((i.quantity * i.unit_price).toFixed(2)),
    }));

    const subtotal = Number(items.reduce((s, i) => s + (Number(i.total_price) || 0), 0).toFixed(2));
    const tax = Number((payload.tax ?? 0).toFixed(2));
    const grand_total = Number((subtotal + tax).toFixed(2));

    const orderInsert = {
      order_id: payload.order_id || genOrderId(),
      customer_id: payload.customer_id,
      po_number: payload.po_number ?? null,
      quotation_number: payload.quotation_number ?? null,
      enquiry_number: payload.enquiry_number ?? null,
      order_date: payload.order_date,
      required_date: payload.required_date ?? null,
      terms: payload.terms ?? null,
      special_instructions: payload.special_instructions ?? null,
      status: payload.status || 'Pending',
      subtotal,
      tax,
      grand_total,
    };

    const { data: order, error } = await supabase.from('orders').insert([orderInsert]).select('*').single();
    if (error) throw new HttpError(400, error.message);

    const itemsInsert = items.map((i) => ({ ...i, order_id: order.id }));
    const { error: itemsError } = await supabase.from('order_items').insert(itemsInsert);
    if (itemsError) {
      await supabase.from('orders').delete().eq('id', order.id);
      throw new HttpError(400, itemsError.message);
    }

    res.status(201).json({ ...order, items: itemsInsert });
  } catch (err) {
    if (err?.name === 'ZodError') return next(new HttpError(400, err.issues.map(i => i.message).join(', ')));
    next(err);
  }
}

async function updateOrder(req, res, next) {
  try {
    const id = req.params.id;
    const patchSchema = orderSchema.partial().extend({
      items: z.array(orderItemSchema).optional(),
      status: statusEnum.optional(),
      customer_id: z.string().uuid().optional(),
    });
    const payload = patchSchema.parse(req.body);

    const orderPatch = { ...payload };
    delete orderPatch.items;

    let newItems = null;
    if (payload.items) {
      newItems = payload.items.map((i) => ({
        order_id: id,
        part_number: i.part_number,
        description: i.description ?? null,
        uom: i.uom ?? null,
        location: i.location ?? null,
        quantity: i.quantity,
        unit_price: i.unit_price,
        total_price: Number((i.quantity * i.unit_price).toFixed(2)),
      }));
      const subtotal = Number(newItems.reduce((s, i) => s + (Number(i.total_price) || 0), 0).toFixed(2));
      let tax = 0;
      if (payload.tax != null) {
        tax = Number(payload.tax.toFixed(2));
      } else {
        const { data: existing, error: fetchErr } = await supabase
          .from('orders')
          .select('tax')
          .eq('id', id)
          .maybeSingle();
        if (fetchErr) throw new HttpError(500, fetchErr.message);
        tax = Number((Number(existing?.tax) || 0).toFixed(2));
      }
      orderPatch.subtotal = subtotal;
      if (payload.tax != null) orderPatch.tax = tax;
      orderPatch.grand_total = Number((subtotal + tax).toFixed(2));
    }

    const { data: updated, error } = await supabase.from('orders').update(orderPatch).eq('id', id).select('*').maybeSingle();
    if (error) throw new HttpError(400, error.message);
    if (!updated) throw new HttpError(404, 'Order not found');

    if (newItems) {
      const { error: delErr } = await supabase.from('order_items').delete().eq('order_id', id);
      if (delErr) throw new HttpError(400, delErr.message);
      const { error: insErr } = await supabase.from('order_items').insert(newItems);
      if (insErr) throw new HttpError(400, insErr.message);
    }

    res.json(updated);
  } catch (err) {
    if (err?.name === 'ZodError') return next(new HttpError(400, err.issues.map(i => i.message).join(', ')));
    next(err);
  }
}

async function deleteOrder(req, res, next) {
  try {
    const id = req.params.id;
    const { error: itemsErr } = await supabase.from('order_items').delete().eq('order_id', id);
    if (itemsErr) throw new HttpError(400, itemsErr.message);
    const { error } = await supabase.from('orders').delete().eq('id', id);
    if (error) throw new HttpError(400, error.message);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = { listOrders, getOrder, createOrder, updateOrder, deleteOrder };

