import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorText } from '../api';
import { useAuth } from '../AuthContext';

function Stat({ label, value, sub }) {
  return (
    <div className="card stat">
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
      {sub && <div className="muted small">{sub}</div>}
    </div>
  );
}

function Target({ title, value, target, detail }) {
  const met = value !== null && value >= target;
  return (
    <div className="card">
      <h3>{title}</h3>
      <div className="target-row">
        <span className="big">{value === null ? '—' : `${value}%`}</span>
        <span className={`pill ${met ? 'ok' : 'warn'}`}>Target {target}%</span>
      </div>
      <div className="bar"><div style={{ width: `${Math.min(value || 0, 100)}%` }} /></div>
      <p className="muted small">{detail}</p>
    </div>
  );
}

export default function Dashboard() {
  const { user, catalog } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [sendResult, setSendResult] = useState('');

  const load = () => api.get('/dashboard').then((r) => setStats(r.data)).catch((e) => setError(errorText(e)));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, []);

  const sendWeekly = async () => {
    setSending(true);
    setSendResult('');
    try {
      const { data } = await api.post('/sms/broadcast');
      setSendResult(`Advice sent to ${data.sent} of ${data.farmers} farmers${data.failed ? `, ${data.failed} failed` : ''}.`);
      load();
    } catch (err) {
      setSendResult(errorText(err));
    }
    setSending(false);
  };

  if (error) return <div className="alert error">{error}</div>;
  if (!stats) return <div className="center-msg">Loading…</div>;

  const { totals, objective3, objective4, practices, byAgent } = stats;
  const practiceName = (p) => catalog?.practices[p]?.en || p;

  return (
    <div>
      <div className="page-head">
        <h2>Muraho, {user.name.split(' ')[0]}</h2>
        {user.role === 'agent'
          ? <Link className="button" to="/app/farmers?new=1">+ Register farmer</Link>
          : <button onClick={sendWeekly} disabled={sending}>{sending ? 'Sending…' : 'Send this week\u2019s advice by SMS'}</button>}
      </div>

      {sendResult && <div className="alert info">{sendResult}</div>}

      <div className="grid stats">
        <Stat label="Farmers registered" value={totals.farmers} sub={`${stats.sms?.active ?? 0} joined by SMS · ${totals.femaleFarmers} women`} />
        <Stat label="Advice sent" value={totals.advisories} sub={`${totals.advisoriesDelivered} delivered`} />
        <Stat label="Practice updates" value={totals.practiceUpdates} sub="Replies by SMS and visits" />
        {user.role !== 'agent' && <Stat label="Signing up now" value={stats.sms?.signingUp ?? 0} sub={`${stats.sms?.stopped ?? 0} stopped messages`} />}
      </div>

      <div className="grid two">
        <Target
          title="Farmers with a practice update"
          value={objective3.percent}
          target={objective3.target}
          detail={`${objective3.farmersWithUpdate} of ${totals.farmers} farmers have replied about a practice at least once (Objective 3).`}
        />
        <Target
          title="Farmer satisfaction"
          value={objective4.satisfactionPercent}
          target={objective4.target}
          detail={objective4.responses
            ? `Average rating ${objective4.averageRating}/5 from ${objective4.responses} farmers (Objective 4).`
            : 'No ratings yet. Farmers rate advice by SMS after they reply.'}
        />
      </div>

      <div className="card">
        <h3>Adoption by practice</h3>
        {practices.length === 0 ? <p className="muted">No practices tracked yet.</p> : (
          <table>
            <thead>
              <tr><th>Practice</th><th>Farmers</th><th>Adopted</th><th>Partly</th><th>Not</th><th>Pending</th><th>Verified</th><th>Adoption</th></tr>
            </thead>
            <tbody>
              {practices.map((p) => (
                <tr key={p.practice}>
                  <td>{practiceName(p.practice)}</td>
                  <td>{p.total}</td><td>{p.adopted}</td><td>{p.partially_adopted}</td>
                  <td>{p.not_adopted}</td><td>{p.recommended}</td><td>{p.verified}</td>
                  <td>
                    <div className="bar inline"><div style={{ width: `${p.adoptionRate}%` }} /></div> {p.adoptionRate}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <p className="muted small">Adoption = adopted or partly adopted, using each farmer's latest answer. Verified = seen on the farm by cooperative staff; SMS replies are farmer-reported.</p>
      </div>

      {user.role !== 'agent' && byAgent.some((a) => a.farmers > 0) && (
        <div className="card">
          <h3>Field agent activity</h3>
          <table>
            <thead><tr><th>Agent</th><th>Farmers</th><th>Advisories</th><th>Practice updates</th></tr></thead>
            <tbody>
              {byAgent.map((a) => (
                <tr key={a.agentId}><td>{a.name}</td><td>{a.farmers}</td><td>{a.advisories}</td><td>{a.practiceUpdates}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
