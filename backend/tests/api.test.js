// HTTP tests for behaviour that does not need a database.
process.env.NODE_ENV = 'test';
const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const app = require('../app');
const { requireRole, farmerScope, signToken } = require('../middleware/auth');
const { summarize: summarizeWeather } = require('../services/weather');
const { fallbackSummary } = require('../services/llm');

test('health check works', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
});

test('protected routes need a token', async () => {
  for (const path of ['/api/farmers', '/api/dashboard', '/api/users', '/api/advisories', '/api/practice-logs']) {
    const res = await request(app).get(path);
    assert.equal(res.status, 401, path);
  }
});

test('a bad token is rejected', async () => {
  const res = await request(app).get('/api/farmers').set('Authorization', 'Bearer nonsense');
  assert.equal(res.status, 401);
});

test('login needs email and password', async () => {
  const res = await request(app).post('/api/auth/login').send({ email: 'a@b.c' });
  assert.equal(res.status, 400);
});

test('requireRole blocks other roles', () => {
  let status;
  const res = { status: (s) => ({ json: () => { status = s; } }) };
  requireRole('admin')({ user: { role: 'agent' } }, res, () => { status = 'next'; });
  assert.equal(status, 403);
  requireRole('admin', 'agent')({ user: { role: 'agent' } }, res, () => { status = 'next'; });
  assert.equal(status, 'next');
});

test('farmer scope depends on role', () => {
  assert.deepEqual(farmerScope({ role: 'admin' }), {});
  assert.deepEqual(farmerScope({ role: 'coop_lead', cooperative: 'X' }), { cooperative: 'X' });
  assert.deepEqual(farmerScope({ role: 'agent', _id: 'u1' }), { agent: 'u1' });
  assert.deepEqual(farmerScope({ role: 'coop_lead' }), { cooperative: '__none__' });
});

test('tokens are signed', () => {
  assert.match(signToken({ _id: 'u1', role: 'agent' }), /^ey/);
});

test('weather summary from Open-Meteo data', () => {
  const s = summarizeWeather({ precipitation_sum: [0, 0.5, 25, 30, 2, 0, null], temperature_2m_max: [24, 27, 31] });
  assert.equal(s.totalRainMm, 57.5);
  assert.equal(s.heavyRainDays, 2);
  assert.equal(s.dryDays, 4);
  assert.equal(s.maxTempC, 31);
});

test('fallback summary lists rule actions in both languages', () => {
  const s = fallbackSummary([{ action_en: 'Do X', action_rw: 'Kora X' }]);
  assert.equal(s.summary_en, '• Do X');
  assert.equal(s.summary_rw, '• Kora X');
  assert.equal(s.generatedBy, 'rules');
});
