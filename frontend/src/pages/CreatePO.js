import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { customerApi, ordersApi, partApi } from '../api/services';

function CreateOrder() {
  const [customers, setCustomers] = useState([]);
  const [parts, setParts] = useState([]);
  const [partsLoaded, setPartsLoaded] = useState(false);
  const [form, setForm] = useState({
    customer_id: '',
    po_number: '',
    quotation_number: '',
    enquiry_number: '',
    order_date: new Date().toISOString().slice(0, 10),
    required_date: '',
    terms: '',
    special_instructions: '',
    tax: 0,
    items: [{ part_number: '', description: '', uom: 'PCS', location: '', quantity: 1, unit_price: 0 }],
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    customerApi.list().then(r => setCustomers(r.data)).catch(() => {});
    partApi.list().then(r => setParts(r.data)).catch(() => {}).finally(() => setPartsLoaded(true));
  }, []);

  const addRow = () => setForm((f) => ({
    ...f,
    items: [...f.items, { part_number: '', description: '', uom: 'PCS', location: '', quantity: 1, unit_price: 0 }],
  }));

  const removeRow = (idx) => setForm((f) => {
    if (f.items.length <= 1) return f;
    const items = [...f.items];
    items.splice(idx, 1);
    return { ...f, items };
  });

  const updateItem = (idx, patch) => setForm((f) => {
    const items = [...f.items];
    items[idx] = { ...items[idx], ...patch };
    return { ...f, items };
  });

  const calculated = useMemo(() => {
    const subtotal = form.items.reduce((s, i) => s + (Number(i.quantity) || 0) * (Number(i.unit_price) || 0), 0);
    const tax = Number(form.tax) || 0;
    const grand = subtotal + tax;
    return {
      subtotal: Number(subtotal.toFixed(2)),
      tax: Number(tax.toFixed(2)),
      grand_total: Number(grand.toFixed(2)),
    };
  }, [form.items, form.tax]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!partsLoaded) { setError('Loading Part Master...'); return; }
    if (partsLoaded && parts.length === 0) { setError('Part Master is empty. Please migrate Part Master before creating orders.'); return; }
    if (!form.customer_id) { setError('Select a customer'); return; }
    const items = form.items
      .map((i) => ({
        ...i,
        quantity: Number(i.quantity) || 0,
        unit_price: Number(i.unit_price) || 0,
      }))
      .filter((i) => i.part_number && i.quantity > 0);

    if (items.length === 0) { setError('Add at least one item with part number and quantity'); return; }

    const payload = {
      customer_id: form.customer_id,
      po_number: form.po_number || null,
      quotation_number: form.quotation_number || null,
      enquiry_number: form.enquiry_number || null,
      order_date: form.order_date,
      required_date: form.required_date || null,
      terms: form.terms || null,
      special_instructions: form.special_instructions || null,
      tax: Number(form.tax) || 0,
      items: items.map((i) => ({
        part_number: i.part_number,
        description: i.description || null,
        uom: i.uom || null,
        location: i.location || null,
        quantity: i.quantity,
        unit_price: i.unit_price,
      })),
    };

    try {
      const res = await ordersApi.create(payload);
      setSuccess(`Order created: ${res.data.order_id}`);
      setForm({
        customer_id: '',
        po_number: '',
        quotation_number: '',
        enquiry_number: '',
        order_date: new Date().toISOString().slice(0, 10),
        required_date: '',
        terms: '',
        special_instructions: '',
        tax: 0,
        items: [{ part_number: '', description: '', uom: 'PCS', location: '', quantity: 1, unit_price: 0 }],
      });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h1>Create New Order</h1>
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {partsLoaded && parts.length === 0 && (
        <div className="alert alert-info">
          Part Master must be migrated before creating orders. Go to <Link to="/parts">Part Master</Link> and upload the Excel file.
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="card">
          <h2>Customer</h2>
          <div className="form-row">
            <div className="form-group" style={{ flex: 1 }}>
              <label>Customer *</label>
              <select value={form.customer_id} onChange={(e) => setForm({ ...form, customer_id: e.target.value })} required>
                <option value="">Select customer</option>
                {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="card">
          <h2>Order Details</h2>
          <div className="form-row">
            <div className="form-group">
              <label>PO Number</label>
              <input value={form.po_number} onChange={(e) => setForm({ ...form, po_number: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Quotation Number</label>
              <input value={form.quotation_number} onChange={(e) => setForm({ ...form, quotation_number: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Enquiry Number</label>
              <input value={form.enquiry_number} onChange={(e) => setForm({ ...form, enquiry_number: e.target.value })} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Order Date *</label>
              <input type="date" value={form.order_date} onChange={(e) => setForm({ ...form, order_date: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Required Date</label>
              <input type="date" value={form.required_date} onChange={(e) => setForm({ ...form, required_date: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Tax</label>
              <input type="number" min="0" step="0.01" value={form.tax} onChange={(e) => setForm({ ...form, tax: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label>Terms</label>
            <input value={form.terms} onChange={(e) => setForm({ ...form, terms: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Special Instructions</label>
            <textarea value={form.special_instructions} onChange={(e) => setForm({ ...form, special_instructions: e.target.value })} rows={2} />
          </div>
        </div>

        <div className="card">
          <h2>Order Items</h2>
          <table>
            <thead>
              <tr>
                <th>Part Number *</th>
                <th>Description</th>
                <th>UOM</th>
                <th>Location</th>
                <th>Qty *</th>
                <th>Unit Price</th>
                <th>Total</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {form.items.map((row, idx) => {
                const total = (Number(row.quantity) || 0) * (Number(row.unit_price) || 0);
                return (
                  <tr key={idx}>
                    <td>
                      <select
                        value={row.part_number}
                        onChange={(e) => {
                          const pn = e.target.value;
                          const p = parts.find(x => x.part_number === pn);
                          updateItem(idx, {
                            part_number: pn,
                            description: p?.description || '',
                            uom: p?.uom || 'PCS',
                            location: p?.location || '',
                          });
                        }}
                        disabled={!partsLoaded || parts.length === 0}
                      >
                        <option value="">{partsLoaded && parts.length ? 'Select part' : 'No parts available'}</option>
                        {parts.map(p => (
                          <option key={p.id} value={p.part_number}>{p.part_number}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <input value={row.description} onChange={(e) => updateItem(idx, { description: e.target.value })} />
                    </td>
                    <td style={{ width: 120 }}>
                      <input value={row.uom} onChange={(e) => updateItem(idx, { uom: e.target.value })} />
                    </td>
                    <td>
                      <input value={row.location} onChange={(e) => updateItem(idx, { location: e.target.value })} />
                    </td>
                    <td style={{ width: 110 }}>
                      <input type="number" min="0.001" step="0.001" value={row.quantity} onChange={(e) => updateItem(idx, { quantity: e.target.value })} />
                    </td>
                    <td style={{ width: 140 }}>
                      <input type="number" min="0" step="0.01" value={row.unit_price} onChange={(e) => updateItem(idx, { unit_price: e.target.value })} />
                    </td>
                    <td style={{ width: 140 }}>{total.toFixed(2)}</td>
                    <td style={{ width: 110 }}>
                      <button type="button" className="btn btn-sm btn-danger" onClick={() => removeRow(idx)}>Remove</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <button type="button" className="btn btn-secondary" onClick={addRow} style={{ marginTop: '0.5rem' }}>Add Row</button>

          <div className="mt-4 flex flex-col gap-1">
            <div className="text-slate-700"><strong>Subtotal:</strong> ₹{calculated.subtotal.toFixed(2)}</div>
            <div className="text-slate-700"><strong>Tax:</strong> ₹{calculated.tax.toFixed(2)}</div>
            <div className="text-slate-900"><strong>Grand Total:</strong> ₹{calculated.grand_total.toFixed(2)}</div>
          </div>
        </div>

        <button type="submit" className="btn btn-primary">Create Order</button>
      </form>
    </div>
  );
}

export default CreateOrder;
