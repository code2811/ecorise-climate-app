import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import api, { errorText } from '../api';
import { useAuth } from '../AuthContext';

const SMS_STATUS = { active: 'Active', pending: 'Signing up', stopped: 'Stopped' };

const EMPTY = {
  fullName: '', phone: '', gender: '', village: '', cell: '', sector: '', crops: [], plotSizeHa: '', notes: '',
  consentGiven: false, agentId: '', language: 'rw',
};

function FarmerForm({ onSaved, onCancel }) {
  const { user, catalog } = useAuth();
  const [form, setForm] = useState({ ...EMPTY, sector: user.sector || '' });
  const [agents, setAgents] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user.role === 'admin') api.get('/users?role=agent').then((r) => setAgents(r.data));
  }, [user.role]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const toggleCrop = (c) => setForm({
    ...form, crops: form.crops.includes(c) ? form.crops.filter((x) => x !== c) : [...form.crops, c],
  });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.crops.length) return setError('Select at least one crop.');
    if (!form.consentGiven) return setError('The farmer must give consent before registration.');
    setBusy(true);
    try {
      const body = { ...form, plotSizeHa: form.plotSizeHa === '' ? undefined : Number(form.plotSizeHa) };
      if (!body.gender) delete body.gender;
      if (!body.agentId) delete body.agentId;
      if (!body.phone) delete body.phone;
      const { data } = await api.post('/farmers', body);
      onSaved(data);
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };

  return (
    <form className="card form" onSubmit={submit}>
      <h3>Register a farmer</h3>
      {error && <div className="alert error">{error}</div>}
      <div className="form-grid">
        <label>Full name *<input value={form.fullName} onChange={set('fullName')} required /></label>
        <label>Phone (for SMS advice)<input value={form.phone} onChange={set('phone')} placeholder="0788 123 456" /></label>
        <label>SMS language
          <select value={form.language} onChange={set('language')}>
            <option value="rw">Kinyarwanda</option><option value="en">English</option>
          </select>
        </label>
        <label>Gender
          <select value={form.gender} onChange={set('gender')}>
            <option value="">—</option><option value="female">Female</option><option value="male">Male</option><option value="other">Other</option>
          </select>
        </label>
        <label>Sector *
          <select value={form.sector} onChange={set('sector')} required>
            <option value="">Choose…</option>
            {Object.entries(catalog.sectors).map(([s, v]) => <option key={s} value={s}>{s} ({v.district})</option>)}
          </select>
        </label>
        <label>Cell<input value={form.cell} onChange={set('cell')} /></label>
        <label>Village<input value={form.village} onChange={set('village')} /></label>
        <label>Plot size (ha)<input type="number" step="0.01" min="0" max="50" value={form.plotSizeHa} onChange={set('plotSizeHa')} /></label>
        {user.role === 'admin' && (
          <label>Field agent (optional)
            <select value={form.agentId} onChange={set('agentId')}>
              <option value="">None</option>
              {agents.map((a) => <option key={a._id} value={a._id}>{a.name}</option>)}
            </select>
          </label>
        )}
      </div>
      <fieldset>
        <legend>Crops *</legend>
        {Object.entries(catalog.crops).map(([c, v]) => (
          <label key={c} className="check">
            <input type="checkbox" checked={form.crops.includes(c)} onChange={() => toggleCrop(c)} /> {v.en} / {v.rw}
          </label>
        ))}
      </fieldset>
      <label>Notes<textarea value={form.notes} onChange={set('notes')} rows={2} /></label>
      <label className="check consent">
        <input type="checkbox" checked={form.consentGiven} onChange={set('consentGiven')} />
        The farmer agrees to take part in the EcoRise pilot, to receive advice by SMS, and for their information to be stored.
      </label>
      <div className="actions">
        <button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save farmer'}</button>
        <button type="button" className="secondary" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

export default function Farmers() {
  const { catalog } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [farmers, setFarmers] = useState(null);
  const [q, setQ] = useState('');
  const [error, setError] = useState('');
  const showForm = params.get('new') === '1';

  useEffect(() => {
    const t = setTimeout(() => {
      api.get('/farmers', { params: q ? { q } : {} })
        .then((r) => setFarmers(r.data))
        .catch((e) => setError(errorText(e)));
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <div>
      <div className="page-head">
        <h2>Farmers</h2>
        {!showForm && <button onClick={() => setParams({ new: '1' })}>+ Register farmer</button>}
      </div>

      {showForm && <FarmerForm onSaved={(f) => navigate(`/app/farmers/${f._id}`)} onCancel={() => setParams({})} />}
      {error && <div className="alert error">{error}</div>}

      <input className="search" placeholder="Search by name…" value={q} onChange={(e) => setQ(e.target.value)} />

      {!farmers ? <div className="center-msg">Loading…</div> : farmers.length === 0 ? (
        <p className="muted">No farmers yet.</p>
      ) : (
        <div className="card">
          <table>
            <thead><tr><th>Name</th><th>Phone</th><th>Location</th><th>Crops</th><th>Joined</th><th>SMS</th></tr></thead>
            <tbody>
              {farmers.map((f) => (
                <tr key={f._id} className="clickable" onClick={() => navigate(`/app/farmers/${f._id}`)}>
                  <td><Link to={`/app/farmers/${f._id}`}>{f.fullName || 'Name not given'}</Link></td>
                  <td>{f.phone || '—'}</td>
                  <td>{[f.village, f.sector].filter(Boolean).join(', ') || '—'}</td>
                  <td>{f.crops.map((c) => catalog.crops[c]?.en || c).join(', ') || '—'}</td>
                  <td>{f.source === 'sms' ? 'By SMS' : 'On website'}</td>
                  <td><span className={`pill sms-${f.status}`}>{SMS_STATUS[f.status] || f.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
