const test = require('node:test');
const assert = require('node:assert');
const { computeStats } = require('../services/stats');

const farmers = [
  { _id: 'f1', agent: 'a1', gender: 'female' },
  { _id: 'f2', agent: 'a1', gender: 'male' },
  { _id: 'f3', agent: 'a2', gender: 'female' },
  { _id: 'f4', agent: 'a2', gender: 'female' },
];
const agents = [{ _id: 'a1', name: 'A' }, { _id: 'a2', name: 'B' }];
const logs = [
  { farmer: 'f1', agent: 'a1', practice: 'mulching', status: 'recommended', visitDate: '2026-11-01' },
  { farmer: 'f1', agent: 'a1', practice: 'mulching', status: 'adopted', verified: true, visitDate: '2026-11-10' },
  { farmer: 'f2', agent: 'a1', practice: 'mulching', status: 'recommended', visitDate: '2026-11-01' },
  { farmer: 'f3', agent: 'a2', practice: 'mulching', status: 'not_adopted', visitDate: '2026-11-08' },
  { farmer: 'f3', agent: 'a2', practice: 'compost', status: 'partially_adopted', visitDate: '2026-11-08' },
  { farmer: 'other', agent: 'a2', practice: 'compost', status: 'adopted', visitDate: '2026-11-08' }, // out of scope
];
const advisories = [
  { agent: 'a1', deliveredAt: new Date(), feedbackRating: 4 },
  { agent: 'a2', deliveredAt: null, feedbackRating: 5 },
  { agent: 'a2' },
];

test('objective 3 counts farmers with a real practice update', () => {
  const s = computeStats({ farmers, advisories, logs, agents });
  assert.equal(s.objective3.farmersWithUpdate, 2); // f1 and f3
  assert.equal(s.objective3.percent, 50);
});

test('latest status per practice drives adoption rate', () => {
  const s = computeStats({ farmers, advisories, logs, agents });
  const mulching = s.practices.find((p) => p.practice === 'mulching');
  assert.equal(mulching.total, 3);
  assert.equal(mulching.adopted, 1);
  assert.equal(mulching.recommended, 1);
  assert.equal(mulching.not_adopted, 1);
  assert.equal(mulching.verified, 1);
  assert.equal(mulching.adoptionRate, 33);
});

test('objective 4 converts average rating to a percentage', () => {
  const s = computeStats({ farmers, advisories, logs, agents });
  assert.equal(s.objective4.averageRating, 4.5);
  assert.equal(s.objective4.satisfactionPercent, 90);
});

test('totals and per-agent counts', () => {
  const s = computeStats({ farmers, advisories, logs, agents });
  assert.equal(s.totals.farmers, 4);
  assert.equal(s.totals.femaleFarmers, 3);
  assert.equal(s.totals.advisoriesDelivered, 1);
  assert.deepEqual(s.byAgent.map((a) => a.farmers), [2, 2]);
  assert.deepEqual(s.byAgent.map((a) => a.practiceUpdates), [1, 2]);
});

test('empty data does not crash', () => {
  const s = computeStats({});
  assert.equal(s.objective3.percent, 0);
  assert.equal(s.objective4.satisfactionPercent, null);
});
