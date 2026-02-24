import React, { useState, useEffect } from 'react';
import { customerApi } from '../api/services';

function CustomerMaster() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    alt_phone: '',
    email: '',
    website: '',
    gst_number: '',
    address1: '',
    address2: '',
    address3: '',
    person_in_charge: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadCustomers = async () => {
    try {
      const res = await customerApi.list(search || undefined);
      setCustomers(res.data);
    } catch (e) {
      setError(e.message);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, [search]);

  const resetForm = () => {
    setForm({
      name: '',
      phone: '',
      alt_phone: '',
      email: '',
      website: '',
      gst_number: '',
      address1: '',
      address2: '',
      address3: '',
      person_in_charge: '',
    });
    setEditing(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      if (editing) {
        await customerApi.update(editing.id, form);
        setSuccess('Customer updated.');
      } else {
        await customerApi.create(form);
        setSuccess('Customer created.');
      }
      resetForm();
      loadCustomers();
    } catch (e) {
      setError(e.message);
    }
  };

  const handleEdit = (c) => {
    setEditing(c);
    setForm({
      name: c.name || '',
      phone: c.phone || '',
      alt_phone: c.alt_phone || '',
      email: c.email || '',
      website: c.website || '',
      gst_number: c.gst_number || '',
      address1: c.address1 || '',
      address2: c.address2 || '',
      address3: c.address3 || '',
      person_in_charge: c.person_in_charge || '',
    });
  };

  const handleDelete = async (id) => {
    // eslint-disable-next-line no-alert
    if (!window.confirm('Delete this customer?')) return;
    setError('');
    setSuccess('');
    try {
      await customerApi.remove(id);
      setSuccess('Customer deleted.');
      loadCustomers();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div>
      <h1>Customer Master</h1>
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="card">
        <h2>{editing ? 'Edit Customer' : 'Add Customer'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>Customer Name *</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Person in Charge</label>
              <input value={form.person_in_charge} onChange={(e) => setForm({ ...form, person_in_charge: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label>Address Line 1</label>
            <input value={form.address1} onChange={(e) => setForm({ ...form, address1: e.target.value })} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Address Line 2</label>
              <input value={form.address2} onChange={(e) => setForm({ ...form, address2: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Address Line 3</label>
              <input value={form.address3} onChange={(e) => setForm({ ...form, address3: e.target.value })} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Phone</label>
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Alternate Phone</label>
              <input value={form.alt_phone} onChange={(e) => setForm({ ...form, alt_phone: e.target.value })} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Email</label>
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Website</label>
              <input value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
            </div>
            <div className="form-group">
              <label>GST Number</label>
              <input value={form.gst_number} onChange={(e) => setForm({ ...form, gst_number: e.target.value })} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
            <button type="submit" className="btn btn-primary">Save</button>
            {editing && <button type="button" className="btn btn-secondary" onClick={resetForm}>Cancel</button>}
          </div>
        </form>
      </div>

      <div className="card">
        <h2>Customer List</h2>
        <div className="form-group">
          <input placeholder="Search by name..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ maxWidth: 300 }} />
        </div>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Phone</th>
              <th>Email</th>
              <th>GST</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {customers.map(c => (
              <tr key={c.id}>
                <td>{c.name}</td>
                <td>{c.phone || '-'}</td>
                <td>{c.email || '-'}</td>
                <td>{c.gst_number || '-'}</td>
                <td style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn btn-sm btn-secondary" onClick={() => handleEdit(c)}>Edit</button>
                  <button className="btn btn-sm btn-danger" onClick={() => handleDelete(c.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default CustomerMaster;
