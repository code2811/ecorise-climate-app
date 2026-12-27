import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errorText } from '../api';
import { useAuth, STATUS_LABELS } from '../AuthContext';

const PRIORITY_LABELS = { high: 'Do first', medium: 'This season', low: 'Long term' };
const SIGNAL_LABELS = { heavy_rain: 'Heavy rain', dry_spell: 'Dry spell', heat: 'Heat' };
const today = () => new Date().toISOString().slice(0, 10);
const fmtDate = (d) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

function AdvisoryCard({ advisory, canEdit, onChange }) {
  const { catalog } = useAuth();
  const [lang, setLang] = useState('rw');
  const [error, setError] = useState('');
  const w = advisory.weather || {};

  const act = async (path, body) => {
    setError('');
    try {
      const { data } = await api.patch(`/advisories/${advisory._id}/${path}`, body);
      onChange(data);
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <div className="card advisory">
      <div className="advisory-head">
        <div>
          <strong>{catalog.crops[advisory.crop]?.en}</strong> · Season {advisory.season} · {fmtDate(advisory.createdAt)}
          <div className="muted small">
            {w.available
              ? `Next ${w.days} days: ${w.totalRainMm} mm rain, ${w.heavyRainDays} heavy-rain days, max ${w.maxTempC}°C`
              : 'Forecast unavailable, so this is crop-based advice only'}
          </div>
        </div>
        <div className="lang-toggle">
          <button className={lang === 'rw' ? '' : 'secondary'} onClick={() => setLang('rw')}>Kinyarwanda</button>
          <button className={lang === 'en' ? '' : 'secondary'} onClick={() => setLang('en')}>English</button>
        </div>
      </div>

      {advisory.signals?.length > 0 && (
        <div className="signals">{advisory.signals.map((s) => <span key={s} className="pill warn">{SIGNAL_LABELS[s] || s}</span>)}</div>
      )}

      <ol className="recs">
        {advisory.recommendations.map((r) => (
          <li key={r.practice}>
            <span className={`pill ${r.priority}`}>{PRIORITY_LABELS[r.priority]}</span>{' '}
            <strong>{catalog.practices[r.practice]?.[lang] || r.practice}</strong>
            <div>{lang === 'rw' ? r.action_rw : r.action_en}</div>
            {lang === 'en' && <div className="muted small">Why: {r.reason}</div>}
          </li>
        ))}
      </ol>

      {advisory.generatedBy === 'rules+llm' && (
        <div className="summary"><div className="muted small">Message to read to the farmer (AI-worded)</div>
          {lang === 'rw' ? advisory.summary_rw : advisory.summary_en}
        </div>
      )}

      {error && <div className="alert error">{error}</div>}
      <div className="advisory-foot">
        {advisory.deliveredAt
          ? <span className="pill ok">{advisory.channel === 'sms' ? 'Sent by SMS' : 'Delivered'} {fmtDate(advisory.deliveredAt)}</span>
          : canEdit && <button onClick={() => act('deliver')}>Mark as delivered to farmer</button>}
        {(advisory.deliveredAt || advisory.feedbackRating) && (
          <span className="rating">
            Farmer rating:{' '}
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                className={`star ${advisory.feedbackRating >= n ? 'on' : ''}`}
                disabled={!canEdit}
                title={`${n} of 5`}
                onClick={() => act('feedback', { rating: n })}
              >★</button>
            ))}
          </span>
        )}
      </div>
    </div>
  );
}

function PracticeTracker({ farmerId, logs, canEdit, onLogged, suggested }) {
  const { catalog } = useAuth();
  const [form, setForm] = useState({ practice: '', status: 'adopted', verified: true, visitDate: today(), notes: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Latest status per practice (logs come newest first)
  const current = useMemo(() => {
    const m = new Map();
    logs.forEach((l) => { if (!m.has(l.practice)) m.set(l.practice, l); });
    return [...m.values()];
  }, [logs]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.post('/practice-logs', { ...form, farmerId });
      setForm({ ...form, practice: '', notes: '' });
      onLogged();
    } catch (err) {
      setError(errorText(err));
    }
    setBusy(false);
  };

  const practiceOptions = [...new Set([...suggested, ...Object.keys(catalog.practices)])];

  return (
    <div className="card">
      <h3>Practice tracking</h3>
      {current.length === 0 ? <p className="muted">No practices tracked yet. Generate advice to start.</p> : (
        <table>
          <thead><tr><th>Practice</th><th>Current status</th><th>Last update</th><th>How we know</th></tr></thead>
          <tbody>
            {current.map((l) => (
              <tr key={l.practice}>
                <td>{catalog.practices[l.practice]?.en}</td>
                <td><span className={`pill status-${l.status}`}>{STATUS_LABELS[l.status]}</span></td>
                <td>{fmtDate(l.visitDate)}</td>
                <td>{l.status === 'recommended' ? 'Waiting for reply' : l.verified ? 'Seen on the farm' : l.source === 'sms' ? 'Farmer replied by SMS' : 'Farmer reported'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {canEdit && (
        <form className="log-form" onSubmit={submit}>
          <h4>Record an update</h4>
          {error && <div className="alert error">{error}</div>}
          <div className="form-grid">
            <label>Practice
              <select value={form.practice} onChange={set('practice')} required>
                <option value="">Choose…</option>
                {practiceOptions.map((p) => <option key={p} value={p}>{catalog.practices[p].en}</option>)}
              </select>
            </label>
            <label>Status
              <select value={form.status} onChange={set('status')}>
                {['adopted', 'partially_adopted', 'not_adopted'].map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
              </select>
            </label>
            <label>Date<input type="date" value={form.visitDate} max={today()} onChange={set('visitDate')} required /></label>
          </div>
          <label className="check"><input type="checkbox" checked={form.verified} onChange={set('verified')} /> Seen on the farm (not only reported)</label>
          <label>Notes<input value={form.notes} onChange={set('notes')} placeholder="e.g. mulched half the plot" /></label>
          <button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save update'}</button>
        </form>
      )}

      {logs.length > 0 && (
        <details>
          <summary>Full history ({logs.length})</summary>
          <ul className="history">
            {logs.map((l) => (
              <li key={l._id}>
                {fmtDate(l.visitDate)}: {catalog.practices[l.practice]?.en}, <em>{STATUS_LABELS[l.status]}</em>
                {l.verified ? ' (verified)' : ''}{l.notes ? `. ${l.notes}` : ''}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

export default function FarmerDetail() {
  const { id } = useParams();
  const { user, catalog } = useAuth();
  const [farmer, setFarmer] = useState(null);
  const [advisories, setAdvisories] = useState([]);
  const [logs, setLogs] = useState([]);
  const [crop, setCrop] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const canEdit = ['agent', 'admin', 'coop_lead'].includes(user.role);
  const [sms, setSms] = useState([]);
  const [sendSms, setSendSms] = useState(true);

  const loadLogs = useCallback(
    () => api.get('/practice-logs', { params: { farmerId: id } }).then((r) => setLogs(r.data)),
    [id]
  );

  const loadSms = useCallback(
    () => api.get('/sms/messages', { params: { farmerId: id } }).then((r) => setSms(r.data)).catch(() => setSms([])),
    [id]
  );

  useEffect(() => {
    Promise.all([
      api.get(`/farmers/${id}`),
      api.get('/advisories', { params: { farmerId: id } }),
      loadLogs(),
      loadSms(),
    ]).then(([f, a]) => {
      setFarmer(f.data);
      setCrop(f.data.crops[0]);
      setAdvisories(a.data);
    }).catch((e) => setError(errorText(e)));
  }, [id, loadLogs, loadSms]);

  const generate = async () => {
    setBusy(true);
    setError('');
    try {
      const { data } = await api.post('/advisories', { farmerId: id, crop, sendSms: canSms && sendSms });
      setAdvisories([data, ...advisories]);
      await Promise.all([loadLogs(), loadSms()]);
    } catch (err) {
      setError(errorText(err));
    }
    setBusy(false);
  };

  if (error && !farmer) return <div className="alert error">{error}</div>;
  if (!farmer) return <div className="center-msg">Loading…</div>;

  const suggested = advisories[0]?.recommendations.map((r) => r.practice) || [];
  const canSms = Boolean(farmer.phone) && farmer.status === 'active';
  const smsStatus = { active: 'Getting advice', pending: 'Signing up', stopped: 'Stopped messages' }[farmer.status];

  return (
    <div>
      <Link to="/app/farmers" className="muted small">← All farmers</Link>
      <div className="page-head"><h2>{farmer.fullName || farmer.phone}</h2></div>

      <div className="card profile">
        <div><span className="muted">Location</span>{[farmer.village, farmer.cell, farmer.sector].filter(Boolean).join(', ')}</div>
        <div><span className="muted">Phone</span>{farmer.phone || '—'}</div>
        <div><span className="muted">Crops</span>{farmer.crops.map((c) => catalog.crops[c]?.en).join(', ')}</div>
        <div><span className="muted">Plot</span>{farmer.plotSizeHa != null ? `${farmer.plotSizeHa} ha` : '—'}</div>
        <div><span className="muted">SMS</span>{farmer.phone ? smsStatus : 'No phone'}</div>
        <div><span className="muted">Language</span>{farmer.language === 'en' ? 'English' : 'Kinyarwanda'}</div>
        <div><span className="muted">Joined</span>{farmer.source === 'sms' ? 'By SMS' : 'On the website'}</div>
        {farmer.agent?.name && <div><span className="muted">Field agent</span>{farmer.agent.name}</div>}
        <div><span className="muted">Consent</span>{farmer.consentGiven ? `Yes, ${fmtDate(farmer.consentDate)}` : 'No'}</div>
      </div>

      {canEdit && (
        <div className="card generate">
          <h3>Get climate advice</h3>
          <p className="muted small">Uses the 7-day weather forecast for {farmer.sector} and the rules for the crop.</p>
          <div className="row">
            <select value={crop} onChange={(e) => setCrop(e.target.value)}>
              {farmer.crops.map((c) => <option key={c} value={c}>{catalog.crops[c].en}</option>)}
            </select>
            <button onClick={generate} disabled={busy}>{busy ? 'Checking forecast…' : canSms && sendSms ? 'Generate and send by SMS' : 'Generate advice'}</button>
          </div>
          {canSms && (
            <label className="check"><input type="checkbox" checked={sendSms} onChange={(e) => setSendSms(e.target.checked)} /> Send the top advice to {farmer.phone} by SMS</label>
          )}
          {error && <div className="alert error">{error}</div>}
        </div>
      )}

      <h3 className="section">Advice history</h3>
      {advisories.length === 0 && <p className="muted">No advice yet.</p>}
      {advisories.map((a) => (
        <AdvisoryCard
          key={a._id}
          advisory={a}
          canEdit={canEdit}
          onChange={(updated) => setAdvisories(advisories.map((x) => (x._id === updated._id ? { ...x, ...updated } : x)))}
        />
      ))}

      <PracticeTracker farmerId={id} logs={logs} canEdit={canEdit} onLogged={loadLogs} suggested={suggested} />

      <div className="card">
        <h3>SMS conversation</h3>
        {sms.length === 0 ? <p className="muted">No SMS with this farmer yet.</p> : (
          <div className="sms-thread">
            {sms.map((m) => (
              <div key={m._id} className={`bubble ${m.direction === 'in' ? 'from-farmer' : 'from-ecorise'}`}>
                <span className="bubble-text">{m.text}</span>
                <span className="bubble-time">{fmtDate(m.createdAt)}{m.status === 'failed' ? ' · not delivered' : ''}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
