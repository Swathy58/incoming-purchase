import React, { useEffect, useState } from 'react';
import { ordersApi, dashboardApi } from '../api/services';

function Dashboard() {
  const [stats, setStats] = useState({ total: 0, pending: 0, completed: 0, cancelled: 0 });
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [statsRes, ordersRes] = await Promise.all([
          dashboardApi.stats(),
          ordersApi.list(),
        ]);
        if (!alive) return;
        setStats(statsRes.data);
        setOrders(ordersRes.data || []);
      } catch (e) {
        if (alive) setError(e.message);
      }
    })();
    return () => { alive = false; };
  }, []);

  return (
    <div className="dashboard-page">
      {error && <div className="alert alert-error">{error}</div>}

      {/* Summary cards row */}
      <section className="dashboard-summary-row">
        <div className="summary-card summary-total">
          <div className="summary-card-header">
            <div className="summary-icon summary-icon-total">▢</div>
            <span className="summary-pill">TOTAL</span>
          </div>
          <div className="summary-label">Total Orders</div>
          <div className="summary-value">{stats.total}</div>
        </div>

        <div className="summary-card summary-pending">
          <div className="summary-card-header">
            <div className="summary-icon summary-icon-pending">⏱</div>
            <span className="summary-pill">PENDING</span>
          </div>
          <div className="summary-label">Pending Orders</div>
          <div className="summary-value">{stats.pending}</div>
        </div>

        <div className="summary-card summary-completed">
          <div className="summary-card-header">
            <div className="summary-icon summary-icon-completed">✓</div>
            <span className="summary-pill">COMPLETED</span>
          </div>
          <div className="summary-label">Completed Orders</div>
          <div className="summary-value">{stats.completed}</div>
        </div>

        <div className="summary-card summary-cancelled">
          <div className="summary-card-header">
            <div className="summary-icon summary-icon-cancelled">✕</div>
            <span className="summary-pill">CANCELLED</span>
          </div>
          <div className="summary-label">Cancelled Orders</div>
          <div className="summary-value">{stats.cancelled}</div>
        </div>
      </section>

      {/* Recent orders table */}
      <section className="card dashboard-orders-card">
        <header className="card-header">
          <h2>Recent Purchase Orders</h2>
        </header>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ORDER NO</th>
                <th>CUSTOMER</th>
                <th>PO DATE</th>
                <th>STATUS</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="cell-link">{o.order_id}</td>
                  <td>{o.customer?.name || '-'}</td>
                  <td>{o.order_date || '-'}</td>
                  <td>
                    <span className={`status-pill status-${(o.status || '').toLowerCase() || 'pending'}`}>
                      {o.status || 'Pending'}
                    </span>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ padding: '1rem', color: '#6b7280' }}>
                    No orders yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
