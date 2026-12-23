import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { errorText } from '../api';

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [slow, setSlow] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const timer = setTimeout(() => setSlow(true), 5000);
    try {
      await login(email, password);
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    } finally {
      clearTimeout(timer);
      setSlow(false);
    }
  };

  return (
    <div className="login-page">
      <form className="card login-card" onSubmit={submit}>
        <h1 className="login-logo"><img src="/logo.png" alt="EcoRise" /></h1>
        <p className="muted">Climate advisory for field agents and cooperatives</p>
        {error && <div className="alert error">{error}</div>}
        {slow && <div className="alert info">The server is waking up. This can take up to a minute…</div>}
        <label>Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
        </label>
        <label>Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        <button type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <p className="muted small">Accounts are created by the EcoRise admin. <Link to="/">Back to home</Link></p>
      </form>
    </div>
  );
}
