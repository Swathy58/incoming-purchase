const { z } = require('zod');
const { supabase } = require('../db/supabase');
const { HttpError } = require('../utils/httpError');

const customerSchema = z.object({
  name: z.string().min(1),
  phone: z.string().optional().nullable(),
  alt_phone: z.string().optional().nullable(),
  email: z.string().email().optional().nullable(),
  website: z.string().optional().nullable(),
  gst_number: z.string().optional().nullable(),
  address1: z.string().optional().nullable(),
  address2: z.string().optional().nullable(),
  address3: z.string().optional().nullable(),
  person_in_charge: z.string().optional().nullable(),
});

async function listCustomers(req, res, next) {
  try {
    const search = (req.query.search || '').toString().trim();
    let q = supabase.from('customers').select('*').order('created_at', { ascending: false });
    if (search) q = q.ilike('name', `%${search}%`);
    const { data, error } = await q;
    if (error) throw new HttpError(500, error.message);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

async function createCustomer(req, res, next) {
  try {
    const payload = customerSchema.parse(req.body);
    const { data, error } = await supabase.from('customers').insert([payload]).select('*').single();
    if (error) throw new HttpError(400, error.message);
    res.status(201).json(data);
  } catch (err) {
    if (err?.name === 'ZodError') return next(new HttpError(400, err.issues.map(i => i.message).join(', ')));
    next(err);
  }
}

async function updateCustomer(req, res, next) {
  try {
    const id = req.params.id;
    const payload = customerSchema.partial().parse(req.body);
    const { data, error } = await supabase.from('customers').update(payload).eq('id', id).select('*').single();
    if (error) throw new HttpError(400, error.message);
    if (!data) throw new HttpError(404, 'Customer not found');
    res.json(data);
  } catch (err) {
    if (err?.name === 'ZodError') return next(new HttpError(400, err.issues.map(i => i.message).join(', ')));
    next(err);
  }
}

async function deleteCustomer(req, res, next) {
  try {
    const id = req.params.id;
    const { error } = await supabase.from('customers').delete().eq('id', id);
    if (error) throw new HttpError(400, error.message);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = { listCustomers, createCustomer, updateCustomer, deleteCustomer };

