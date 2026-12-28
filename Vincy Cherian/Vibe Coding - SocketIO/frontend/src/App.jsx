import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import LoginPage from './pages/LoginPage.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import CustomerDashboard from './pages/CustomerDashboard.jsx';

function ProtectedRoute({ children, role }) {
  const { auth } = useAuth();
  if (!auth) return <Navigate to="/login" replace />;
  if (role && auth.user.role !== role) return <Navigate to={auth.user.role === 'admin' ? '/admin' : '/customer'} replace />;
  return children;
}

export default function App() {
  const { auth } = useAuth();

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={auth ? <Navigate to={auth.user.role === 'admin' ? '/admin' : '/customer'} replace /> : <LoginPage />} />
        <Route path="/admin" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
        <Route path="/customer" element={<ProtectedRoute role="customer"><CustomerDashboard /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to={auth ? (auth.user.role === 'admin' ? '/admin' : '/customer') : '/login'} replace />} />
      </Routes>
    </BrowserRouter>
  );
}
