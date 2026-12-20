import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Loader2, AlertCircle, ArrowRight } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

const STATUS_STYLES = {
  pending: { background: '#fef9c3', color: '#854d0e' },
  shipped: { background: '#dbeafe', color: '#1e40af' },
  delivered: { background: '#dcfce7', color: '#166534' },
};

export default function OrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoading(false);
      return;
    }

    const fetchOrders = async () => {
      try {
        setLoading(true);
        const res = await api.get('/orders/my');
        setOrders(res.data?.data || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load orders.');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [user, authLoading]);

  if (authLoading || loading) {
    return (
      <div className="section-padding">
        <div className="container" style={{ textAlign: 'center', padding: '48px 0' }}>
          <Loader2 size={32} className="spin-icon" />
          <p style={{ marginTop: '12px', color: '#64748b' }}>Loading your orders...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="section-padding">
        <div className="container" style={{ textAlign: 'center', maxWidth: '480px' }}>
          <Package size={48} style={{ color: '#64748b', marginBottom: '12px' }} />
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '8px' }}>
            Sign in to view your orders
          </h1>
          <p style={{ color: '#64748b', marginBottom: '20px' }}>
            Log in or create an account to track your ShopNest orders.
          </p>
          <Link to="/login" className="auth-submit-btn">
            <span>Login / Register</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="section-padding">
      <div className="container" style={{ maxWidth: '820px' }}>
        <h1 className="page-heading" style={{ marginBottom: '6px' }}>My Orders</h1>
        <p style={{ color: '#64748b', marginBottom: '24px' }}>
          Showing order history for <strong>{user.name}</strong> ({user.email})
        </p>

        {error && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#b91c1c',
              padding: '12px',
              borderRadius: '10px',
              marginBottom: '16px',
            }}
          >
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {orders.length === 0 ? (
          <div
            style={{
              background: '#fff',
              border: '1px solid #e2e8f0',
              borderRadius: '14px',
              padding: '40px',
              textAlign: 'center',
            }}
          >
            <Package size={44} style={{ color: '#94a3b8', marginBottom: '10px' }} />
            <h3>No orders yet</h3>
            <p style={{ color: '#64748b', margin: '8px 0 18px' }}>
              Place your first order from the cart to see it here!
            </p>
            <Link
              to="/products"
              className="auth-submit-btn"
              style={{ width: 'auto', padding: '12px 24px' }}
            >
              <span>Browse Products</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '16px' }}>
            {orders.map((order) => (
              <div
                key={order._id}
                style={{
                  background: '#fff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '14px',
                  padding: '20px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '8px',
                    marginBottom: '12px',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                      Order #{order._id.slice(-8).toUpperCase()}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
                      {new Date(order.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <span
                    style={{
                      ...(STATUS_STYLES[order.status] || STATUS_STYLES.pending),
                      padding: '4px 12px',
                      borderRadius: '999px',
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      textTransform: 'capitalize',
                    }}
                  >
                    {order.status}
                  </span>
                </div>

                <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '10px' }}>
                  {order.items.map((item, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '0.9rem',
                        padding: '4px 0',
                      }}
                    >
                      <span>
                        {item.name} × {item.quantity}
                      </span>
                      <strong>₹{(item.price * item.quantity).toLocaleString('en-IN')}</strong>
                    </div>
                  ))}
                </div>

                <div
                  style={{
                    borderTop: '1px solid #e2e8f0',
                    marginTop: '10px',
                    paddingTop: '10px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontWeight: 700,
                  }}
                >
                  <span>Total Amount</span>
                  <span>₹{order.totalAmount.toLocaleString('en-IN')}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
