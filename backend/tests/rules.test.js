const test = require('node:test');
const assert = require('node:assert');
const { generateRecommendations, getSeason, getSignals } = require('../services/rules');

const wet = { available: true, totalRainMm: 90, heavyRainDays: 3, dryDays: 0, maxTempC: 25 };
const dry = { available: true, totalRainMm: 3, heavyRainDays: 0, dryDays: 6, maxTempC: 28 };
const hot = { available: true, totalRainMm: 30, heavyRainDays: 0, dryDays: 2, maxTempC: 32 };
const normal = { available: true, totalRainMm: 30, heavyRainDays: 0, dryDays: 2, maxTempC: 26 };

const practices = (r) => r.recommendations.map((x) => x.practice);

test('seasons follow the Rwandan calendar', () => {
  assert.equal(getSeason(new Date('2026-10-01')).code, 'A');
  assert.equal(getSeason(new Date('2027-01-15')).code, 'A');
  assert.equal(getSeason(new Date('2027-03-01')).code, 'B');
  assert.equal(getSeason(new Date('2027-07-01')).code, 'C');
  assert.equal(getSeason(new Date('2027-03-01')).plantingWindow, true);
});

test('signals detect heavy rain, dry spells and heat', () => {
  assert.deepEqual(getSignals(wet), ['heavy_rain']);
  assert.deepEqual(getSignals(dry), ['dry_spell']);
  assert.deepEqual(getSignals(hot), ['heat']);
  assert.deepEqual(getSignals(normal), []);
  assert.deepEqual(getSignals({ available: false }), []);
});

test('heavy rain puts drainage first and adds blight checks for potatoes', () => {
  const r = generateRecommendations({ crop: 'irish_potato', forecast: wet, date: new Date('2026-11-01') });
  assert.equal(r.recommendations[0].priority, 'high');
  assert.ok(practices(r).includes('drainage_trenches'));
  assert.ok(practices(r).includes('crop_monitoring'));
});

test('dry spell in planting window recommends mulching and delayed planting', () => {
  const r = generateRecommendations({ crop: 'maize', forecast: dry, date: new Date('2027-02-20') });
  assert.ok(practices(r).includes('mulching'));
  assert.ok(practices(r).includes('planting_timing'));
  assert.ok(practices(r).includes('water_harvesting'));
});

test('no forecast still gives crop advice, in both languages, max 5, no duplicates', () => {
  for (const crop of Object.keys(require('../config/catalog').CROPS)) {
    const r = generateRecommendations({ crop, forecast: { available: false } });
    assert.ok(r.recommendations.length >= 1 && r.recommendations.length <= 5);
    assert.equal(new Set(practices(r)).size, r.recommendations.length);
    r.recommendations.forEach((x) => assert.ok(x.action_en && x.action_rw));
  }
});

test('unknown crop is rejected', () => {
  assert.throws(() => generateRecommendations({ crop: 'coffee', forecast: normal }));
});
