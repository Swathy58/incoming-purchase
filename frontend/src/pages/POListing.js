import React, { useState, useEffect } from 'react';
import { ordersApi } from '../api/services';

const STATUS_OPTIONS = ['', 'Pending', 'Completed', 'Cancelled'];

function POListing() {
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const res = await ordersApi.list();
      setOrders(res.data || []);
    } catch (e) {
      setError(e.message);
    }
  };

  useEffect(() => {
    load();
  }, [status, search]);

  const changeStatus = async (id, newStatus) => {
    try {
      await ordersApi.update(id, { status: newStatus });
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  const remove = async (id) => {
    // eslint-disable-next-line no-alert
    if (!window.confirm('Delete this order?')) return;
    try {
      await ordersApi.remove(id);
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  const filtered = orders
    .filter((o) => (!status ? true : o.status === status))
    .filter((o) => {
      if (!search) return true;
      const s = search.toLowerCase();
      return (
        (o.order_id || '').toLowerCase().includes(s) ||
        (o.po_number || '').toLowerCase().includes(s) ||
        (o.customer?.name || '').toLowerCase().includes(s)
      );
    });

  return (
    <div>
      <h1>Orders Listing</h1>
      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', marginBottom: '1rem' }}>
          <input placeholder="Search by order id, PO #, customer..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ width: 300 }} />
          <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ width: 150 }}>
            {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s || 'All Status'}</option>)}
          </select>
        </div>

        <table>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer Name</th>
              <th>PO Number</th>
              <th>Order Date</th>
              <th>Required Date</th>
              <th>Status</th>
              <th>Grand Total</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(o => (
              <tr key={o.id}>
                <td>{o.order_id}</td>
                <td>{o.customer?.name || '-'}</td>
                <td>{o.po_number || '-'}</td>
                <td>{o.order_date}</td>
                <td>{o.required_date || '-'}</td>
                <td>{o.status}</td>
                <td>₹{o.grand_total != null ? Number(o.grand_total).toFixed(2) : '0.00'}</td>
                <td>
                  {o.status === 'Pending' && (
                    <>
                      <button className="btn btn-sm btn-success" onClick={() => changeStatus(o.id, 'Completed')}>Complete</button>{' '}
                      <button className="btn btn-sm btn-danger" onClick={() => changeStatus(o.id, 'Cancelled')}>Cancel</button>{' '}
                    </>
                  )}
                  <button className="btn btn-sm btn-secondary" onClick={() => remove(o.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default POListing;
