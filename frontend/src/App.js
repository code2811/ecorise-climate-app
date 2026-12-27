import React from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth, ROLE_LABELS } from './AuthContext';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Farmers from './pages/Farmers';
import FarmerDetail from './pages/FarmerDetail';
import Users from './pages/Users';
import Phone from './pages/Phone';
import './App.css';

function Shell() {
  const { user, loading, logout } = useAuth();
  if (loading) return <div className="center-msg">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="shell">
      <nav className="topbar">
        <span className="brand"><img src="/logo-mark.png" alt="" className="brand-mark" />EcoRise</span>
        <div className="nav-links">
          <NavLink to="/app" end>Dashboard</NavLink>
          <NavLink to="/app/farmers">Farmers</NavLink>
          {user.role !== 'agent' && <NavLink to="/app/phone">Phone simulator</NavLink>}
          {user.role === 'admin' && <NavLink to="/app/users">Users</NavLink>}
        </div>
        <div className="nav-user">
          <span>{user.name} · {ROLE_LABELS[user.role]}</span>
          <button className="btn-link" onClick={logout}>Log out</button>
        </div>
      </nav>
      <main className="content">
        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="farmers" element={<Farmers />} />
          <Route path="farmers/:id" element={<FarmerDetail />} />
          {user.role === 'admin' && <Route path="users" element={<Users />} />}
          {user.role !== 'agent' && <Route path="phone" element={<Phone />} />}
          <Route path="*" element={<Navigate to="/app" replace />} />
        </Routes>
      </main>
    </div>
  );
}

function LoginRoute() {
  const { user, loading } = useAuth();
  if (loading) return <div className="center-msg">Loading…</div>;
  return user ? <Navigate to="/app" replace /> : <Login />;
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<LoginRoute />} />
          <Route path="/app/*" element={<Shell />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
