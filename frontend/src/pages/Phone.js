import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorText } from '../api';

// Acts as a farmer's basic phone, so you can try the SMS service
// (and demo it) without sending real SMS.
const NUMBERS = ['1', '2', '3', '4', '5'];
const WORDS = ['ECORISE', 'YEGO', 'YES', 'INAMA', 'ADVICE', 'HAGARIKA'];
const time = (d) => new Date(d).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

export default function Phone() {
  const [phone, setPhone] = useState('0700 000 001');
  const [text, setText] = useState('');
  const [messages, setMessages] = useState([]);
  const [farmer, setFarmer] = useState(null);
  const [mode, setMode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    api.get('/sms/status').then((r) => setMode(r.data.mode)).catch(() => {});
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [messages]);

  const load = async (number) => {
    setError('');
    try {
      const { data } = await api.get('/sms/messages', { params: { phone: number } });
      setMessages(data);
      setFarmer(null);
    } catch (err) {
      setError(errorText(err));
    }
  };

  const send = async (e, value) => {
    if (e) e.preventDefault();
    const body = (value ?? text).trim();
    if (!body) return;
    setBusy(true);
    setError('');
    try {
      const { data } = await api.post('/sms/simulate', { phone, text: body });
      setMessages(data.messages);
      setFarmer(data.farmer);
      setText('');
    } catch (err) {
      setError(errorText(err));
    }
    setBusy(false);
  };

  const newNumber = () => {
    const n = String(Math.floor(Math.random() * 900) + 100);
    setPhone(`0700 000 ${n}`);
    setMessages([]);
    setFarmer(null);
  };

  return (
    <div>
      <div className="page-head">
        <h2>Phone simulator</h2>
      </div>
      <p className="muted page-intro">
        Try the SMS service as a farmer would, on a basic phone. Messages here are not sent to real phones.
        {mode && <> Real SMS: <strong>{mode}</strong>.</>}
      </p>

      <div className="phone-layout">
        <div className="phone" aria-label="Simulated phone">
          <div className="phone-top">
            <span className="phone-contact">EcoRise</span>
            <span className="muted small">{phone}</span>
          </div>
          <div className="phone-screen" aria-live="polite">
            {messages.length === 0 && (
              <p className="phone-empty">Send <strong>ECORISE</strong> to join, like a farmer would.</p>
            )}
            {messages.map((m) => (
              <div key={m._id} className={`bubble ${m.direction === 'in' ? 'from-farmer' : 'from-ecorise'}`}>
                <span className="bubble-text">{m.text}</span>
                <span className="bubble-time">{time(m.createdAt)}</span>
              </div>
            ))}
            <div ref={endRef} />
          </div>
          <form className="phone-input" onSubmit={send}>
            <label className="sr-only" htmlFor="sms-text">Message</label>
            <input id="sms-text" value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a reply…" autoComplete="off" />
            <button type="submit" disabled={busy || !text.trim()}>{busy ? '…' : 'Send'}</button>
          </form>
        </div>

        <div className="phone-side">
          <div className="card">
            <h3>Test number</h3>
            <div className="row">
              <input value={phone} onChange={(e) => setPhone(e.target.value)} aria-label="Test phone number" />
              <button type="button" className="secondary" onClick={() => load(phone)}>Open</button>
              <button type="button" className="secondary" onClick={newNumber}>New number</button>
            </div>
            <p className="muted small">Use a new number to try signing up from the start.</p>
          </div>

          <div className="card">
            <h3>Quick replies</h3>
            <div className="chips">
              {NUMBERS.map((s) => (
                <button key={s} type="button" className="chip chip-num" disabled={busy} onClick={() => send(null, s)}>{s}</button>
              ))}
            </div>
            <div className="chips">
              {WORDS.map((s) => (
                <button key={s} type="button" className="chip" disabled={busy} onClick={() => send(null, s)}>{s}</button>
              ))}
            </div>
            <p className="muted small">Numbers answer the last question. To pick several crops, type them in the phone, for example 1,2.</p>
          </div>

          {error && <div className="alert error">{error}</div>}

          {farmer && (
            <div className="card">
              <h3>This farmer</h3>
              <p className="small">
                Status: <strong>{farmer.status === 'pending' ? 'signing up' : farmer.status}</strong>
                {farmer.smsStep !== 'language' && <> · {farmer.language === 'rw' ? 'Kinyarwanda' : 'English'}</>}
              </p>
              {farmer.status !== 'pending' && <Link to={`/app/farmers/${farmer._id}`}>Open farmer page</Link>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
