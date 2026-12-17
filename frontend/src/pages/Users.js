import React, { useEffect, useState } from 'react';
import api, { errorText } from '../api';
import { useAuth, ROLE_LABELS } from '../AuthContext';

const EMPTY = { name: '', email: '', password: '', role: 'agent', phone: '', cooperative: '', sector: '' };

export default function Users() {
  const { user: me, catalog } = useAuth();
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () => api.get('/users').then((r) => setUsers(r.data)).catch((e) => setError(errorText(e)));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.post('/users', form);
      setForm(EMPTY);
      await load();
    } catch (err) {
      setError(errorText(err));
    }
    setBusy(false);
  };

  const toggleActive = async (u) => {
    try {
      await api.patch(`/users/${u._id}`, { active: !u.active });
      await load();
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <div>
      <div className="page-head"><h2>Users</h2></div>
      {error && <div className="alert error">{error}</div>}

      <form className="card form" onSubmit={submit}>
        <h3>Add an account</h3>
        <div className="form-grid">
          <label>Name *<input value={form.name} onChange={set('name')} required /></label>
          <label>Email *<input type="email" value={form.email} onChange={set('email')} required /></label>
          <label>Temporary password *<input type="text" minLength={8} value={form.password} onChange={set('password')} required /></label>
          <label>Role
            <select value={form.role} onChange={set('role')}>
              {Object.entries(ROLE_LABELS).map(([r, l]) => <option key={r} value={r}>{l}</option>)}
            </select>
          </label>
          <label>Phone<input value={form.phone} onChange={set('phone')} /></label>
          <label>Cooperative<input value={form.cooperative} onChange={set('cooperative')} /></label>
          <label>Sector
            <select value={form.sector} onChange={set('sector')}>
              <option value="">—</option>
              {Object.keys(catalog.sectors).map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
        </div>
        <button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Create account'}</button>
      </form>

      <div className="card">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Cooperative</th><th>Status</th><th /></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td>{u.name}</td><td>{u.email}</td><td>{ROLE_LABELS[u.role]}</td><td>{u.cooperative || '—'}</td>
                <td>{u.active ? <span className="pill ok">Active</span> : <span className="pill">Disabled</span>}</td>
                <td>{u._id !== me._id && <button className="btn-link" onClick={() => toggleActive(u)}>{u.active ? 'Disable' : 'Enable'}</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
