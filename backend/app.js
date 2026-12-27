const express = require('express');
const cors = require('cors');

const app = express();

const origins = (process.env.CORS_ORIGIN || '').split(',').map((s) => s.trim()).filter(Boolean);
app.use(cors(origins.length ? { origin: origins } : {}));
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false, limit: '20kb' })); // SMS provider callbacks

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/catalog', require('./routes/catalog'));
app.use('/api/farmers', require('./routes/farmers'));
app.use('/api/advisories', require('./routes/advisories'));
app.use('/api/practice-logs', require('./routes/practiceLogs'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/sms', require('./routes/sms'));

app.use((_req, res) => res.status(404).json({ error: 'Not found' }));

// Central error handler: validation problems → 400, everything else → 500
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ error: err.message });
  }
  if (err.code === 11000) return res.status(409).json({ error: 'That record already exists' });
  if (err.status) return res.status(err.status).json({ error: err.message });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
});

module.exports = app;
