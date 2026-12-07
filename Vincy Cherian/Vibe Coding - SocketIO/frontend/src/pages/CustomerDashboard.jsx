import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout.jsx';
import { apiRequest } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import useRealtimeOrders from '../hooks/useRealtimeOrders.js';

const STEPS = ['Order Placed', 'Order Confirmed', 'Processing', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered'];

export default function CustomerDashboard() {
  const { auth } = useAuth();
  const [orders, setOrders] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [notification, setNotification] = useState('');
  const [error, setError] = useState('');

  async function load() {
    try {
      const data = await apiRequest('/customer/orders');
      setOrders(data.orders);
      setSelectedId((current) => current || data.orders[0]?._id || null);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  useEffect(() => { load(); }, []);

  useRealtimeOrders(auth?.token, (update) => {
    setOrders((current) => current.map((order) => {
      if (order._id !== update.orderId) return order;
      const historyEntry = { status: update.status, updatedAt: update.updatedAt };
      return { ...order, currentStatus: update.status, statusHistory: [...order.statusHistory, historyEntry] };
    }));
    setNotification(`Order #${update.orderId.slice(-8).toUpperCase()} updated to ${update.status}`);
  });

  const selected = orders.find((order) => order._id === selectedId) || orders[0];

  return (
    <Layout title="My Orders" subtitle="Track your recent purchases">
      {notification && <button className="toast" onClick={() => setNotification('')} type="button">✓ {notification}<span>×</span></button>}
      {error && <div className="error-message dashboard-error">{error}</div>}

      <div className="customer-grid">
        <section className="order-list">
          {orders.map((order) => (
            <button type="button" key={order._id} className={`order-card ${selected?._id === order._id ? 'active' : ''}`} onClick={() => setSelectedId(order._id)}>
              <div className="order-card-top"><strong>#{order._id.slice(-8).toUpperCase()}</strong><span className="status-badge">{order.currentStatus}</span></div>
              <span className="muted">{order.products.map((product) => product.name).join(', ')}</span>
              <div className="order-card-bottom"><span>{new Date(order.createdAt).toLocaleDateString()}</span><strong>₹{order.totalAmount.toLocaleString('en-IN')}</strong></div>
            </button>
          ))}
          {orders.length === 0 && <div className="empty-state panel">No orders yet</div>}
        </section>

        {selected && (
          <section className="panel tracking-panel">
            <div className="panel-heading"><div><p>Order tracking</p><h2>#{selected._id.slice(-8).toUpperCase()}</h2></div><span className="status-badge">{selected.currentStatus}</span></div>
            <div className="tracking-timeline">
              {STEPS.map((step, index) => {
                const currentIndex = STEPS.indexOf(selected.currentStatus);
                const completed = selected.currentStatus === 'Cancelled' ? false : index <= currentIndex;
                const history = [...(selected.statusHistory || [])].reverse().find((entry) => entry.status === step);
                return <div className={`timeline-step ${completed ? 'completed' : ''}`} key={step}><div className="timeline-marker">{completed ? '✓' : index + 1}</div><div><strong>{step}</strong>{history && <span>{new Date(history.updatedAt).toLocaleString()}</span>}</div></div>;
              })}
            </div>

            {selected.currentStatus === 'Cancelled' && <div className="cancelled-banner">This order has been cancelled</div>}

            <div className="history-section">
              <h3>Status history</h3>
              {[...(selected.statusHistory || [])].reverse().map((entry, index) => (
                <div className="history-row" key={`${entry.status}-${entry.updatedAt}-${index}`}><span className="history-dot" /><div><strong>{entry.status}</strong><span>{new Date(entry.updatedAt).toLocaleString()}</span></div></div>
              ))}
            </div>
          </section>
        )}
      </div>
    </Layout>
  );
}
