import React from 'react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Layout({ children, title, subtitle }) {
  const { auth, logout } = useAuth();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark">T</span><span>TrackFlow</span></div>
        <nav>
          <button className="nav-item active" type="button">{auth?.user.role === 'admin' ? '▦  Dashboard' : '◉  My Orders'}</button>
        </nav>
        <div className="sidebar-user">
          <div className="avatar">{auth?.user.name?.[0]?.toUpperCase()}</div>
          <div><strong>{auth?.user.name}</strong><span>{auth?.user.role}</span></div>
          <button className="logout-icon" onClick={logout} title="Log out">↪</button>
        </div>
      </aside>
      <main className="main-content">
        <header className="page-header">
          <div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>
        </header>
        {children}
      </main>
    </div>
  );
}
