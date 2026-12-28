import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout.jsx';
import { apiRequest } from '../services/api.js';

const STATUSES = ['Order Placed', 'Order Confirmed', 'Processing', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'];

export default function AdminDashboard() {
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({ totalOrders: 0, pendingOrders: 0, shippedOrders: 0, deliveredOrders: 0 });
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState('');

  async function load() {
    try {
      const [ordersData, statsData] = await Promise.all([
        apiRequest('/admin/orders'),
        apiRequest('/admin/orders/stats'),
      ]);
      setOrders(ordersData.orders);
      setStats(statsData.stats);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  useEffect(() => { load(); }, []);

  async function updateStatus(orderId, status) {
    setUpdating(orderId);
    setError('');
    try {
      await apiRequest(`/admin/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      await load();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setUpdating('');
    }
  }

  return (
    <Layout title="Admin Dashboard" subtitle="Manage and track customer orders">
      <section className="stats-grid">
        <StatCard label="Total Orders" value={stats.totalOrders} icon="▦" tone="blue" />
        <StatCard label="Pending" value={stats.pendingOrders} icon="◷" tone="amber" />
        <StatCard label="Shipped" value={stats.shippedOrders} icon="↗" tone="purple" />
        <StatCard label="Delivered" value={stats.deliveredOrders} icon="✓" tone="green" />
      </section>

      {error && <div className="error-message dashboard-error">{error}</div>}

      <section className="panel">
        <div className="panel-heading"><div><h2>All Orders</h2><p>{orders.length} orders in total</p></div></div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Order</th><th>Customer</th><th>Products</th><th>Amount</th><th>Status</th></tr></thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id}>
                  <td><strong>#{order._id.slice(-8).toUpperCase()}</strong><span className="muted">{new Date(order.createdAt).toLocaleDateString()}</span></td>
                  <td><strong>{order.customerId?.name}</strong><span className="muted">{order.customerId?.email}</span></td>
                  <td>{order.products.map((product) => product.name).join(', ')}</td>
                  <td>₹{order.totalAmount.toLocaleString('en-IN')}</td>
                  <td><select className={`status-select status-${order.currentStatus.replaceAll(' ', '-').toLowerCase()}`} value={order.currentStatus} disabled={updating === order._id} onChange={(event) => updateStatus(order._id, event.target.value)}>{STATUSES.map((status) => <option key={status}>{status}</option>)}</select></td>
                </tr>
              ))}
            </tbody>
          </table>
          {orders.length === 0 && <div className="empty-state">No orders found</div>}
        </div>
      </section>
    </Layout>
  );
}

function StatCard({ label, value, icon, tone }) {
  return <article className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div><span>{label}</span><strong>{value}</strong></div></article>;
}
