import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const [role, setRole] = useState('customer');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await authApi.login({ email, password, role });
      login(data.token, data.user);
      navigate(data.user.role === 'admin' ? '/admin' : '/customer');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand"><span className="brand-mark">T</span><span>TrackFlow</span></div>
        <h1>Welcome back</h1>
        <p className="login-subtitle">Sign in to continue tracking your orders</p>

        <div className="role-selector">
          <button className={role === 'admin' ? 'selected' : ''} onClick={() => setRole('admin')} type="button">Admin</button>
          <button className={role === 'customer' ? 'selected' : ''} onClick={() => setRole('customer')} type="button">Customer</button>
        </div>

        <form onSubmit={submit}>
          <label>Email address<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required /></label>
          <label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" required /></label>
          {error && <div className="error-message">{error}</div>}
          <button className="primary-button" disabled={loading} type="submit">{loading ? 'Signing in...' : 'Sign in'}</button>
        </form>
      </div>
    </div>
  );
}
