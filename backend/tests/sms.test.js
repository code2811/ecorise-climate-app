const test = require('node:test');
const assert = require('node:assert');
const { step, normalizePhone, numbers } = require('../services/sms/conversation');
const { adviceMessage } = require('../services/sms/texts');

// Apply a step's updates to a farmer object, like the database would.
function run(farmer, text) {
  const out = step(farmer, text);
  const next = { ...(farmer || {}), ...out.updates };
  Object.keys(next).forEach((k) => next[k] === null && delete next[k]);
  return { farmer: next, ...out };
}

test('full sign-up by SMS in Kinyarwanda', () => {
  let r = run(null, 'hello');
  assert.match(r.replies[0], /Choose a language/);
  assert.equal(r.farmer.status, 'pending');

  r = run(r.farmer, '1');
  assert.equal(r.farmer.language, 'rw');
  assert.match(r.replies[0], /Uhinga iki/);

  r = run(r.farmer, '1, 2');
  assert.deepEqual(r.farmer.crops, ['maize', 'beans']);
  assert.match(r.replies[0], /murenge/);

  r = run(r.farmer, '1');
  assert.equal(r.farmer.sector, 'Bumbogo');
  assert.match(r.replies[0], /YEGO/);

  r = run(r.farmer, 'yego');
  assert.equal(r.farmer.status, 'active');
  assert.equal(r.farmer.consentGiven, true);
  assert.deepEqual(r.action, { type: 'sendAdvice' });
});

test('wrong answers repeat the question', () => {
  const r = run({ status: 'pending', smsStep: 'crop', language: 'en' }, 'banana');
  assert.match(r.replies[0], /did not understand/);
  assert.match(r.replies[0], /What do you grow/);
  assert.deepEqual(r.updates, {});
  assert.match(run({ status: 'pending', smsStep: 'sector', language: 'en' }, '1,2').replies[0], /did not understand/);
  assert.match(run({ status: 'pending', smsStep: 'language' }, '7').replies[0], /Choose a language/);
});

test('sector can be a number or its name', () => {
  const farmer = { status: 'pending', smsStep: 'sector', language: 'rw' };
  assert.equal(run(farmer, '3').farmer.sector, 'Muhazi');
  assert.equal(run(farmer, 'muhazi').farmer.sector, 'Muhazi');
  assert.match(run(farmer, 'Kigali').replies[0], /Ntitwabyumvise/);
});

test('saying NO to consent stops sign-up', () => {
  const r = run({ status: 'pending', smsStep: 'consent', language: 'en' }, 'no');
  assert.equal(r.farmer.status, 'stopped');
  assert.equal(r.action, null);
});

test('reply to advice logs adoption, then asks for a rating', () => {
  const farmer = { status: 'active', smsStep: 'done', language: 'en', consentGiven: true,
    pending: { type: 'adoption', practice: 'mulching', advisory: 'a1' } };
  let r = run(farmer, '2');
  assert.deepEqual(r.action, { type: 'logPractice', status: 'partially_adopted', practice: 'mulching', advisory: 'a1' });
  assert.equal(r.farmer.pending.type, 'rating');
  assert.match(r.replies[0], /How useful/);

  r = run(r.farmer, '5');
  assert.deepEqual(r.action, { type: 'rate', rating: 5, advisory: 'a1' });
  assert.equal(r.farmer.pending, undefined);
});

test('keywords: ADVICE, STOP and starting again', () => {
  const active = { status: 'active', smsStep: 'done', language: 'rw', consentGiven: true };
  assert.deepEqual(run(active, 'inama').action, { type: 'sendAdvice' });

  let r = run(active, 'HAGARIKA');
  assert.equal(r.farmer.status, 'stopped');
  assert.deepEqual(run(r.farmer, 'inama').replies, []); // no messages after STOP
  r = run(r.farmer, 'ecorise');
  assert.equal(r.farmer.status, 'active');
  assert.match(r.replies[0], /Murakaza neza nanone/);
});

test('unknown text from an active farmer gets the help menu', () => {
  const r = run({ status: 'active', smsStep: 'done', language: 'en', consentGiven: true }, 'what?');
  assert.match(r.replies[0], /send ADVICE/);
});

test('phone numbers are normalised', () => {
  assert.equal(normalizePhone('0788 123 456'), '+250788123456');
  assert.equal(normalizePhone('250788123456'), '+250788123456');
  assert.equal(normalizePhone('+250 788-123-456'), '+250788123456');
  assert.equal(normalizePhone('12'), null);
});

test('number lists', () => {
  assert.deepEqual(numbers('1,3', 3), [1, 3]);
  assert.deepEqual(numbers('2 2', 3), [2]);
  assert.equal(numbers('4', 3), null);
  assert.equal(numbers('one', 3), null);
});

test('advice SMS includes signal, action and the follow-up question', () => {
  const rec = { action_en: 'Clear drainage channels.', action_rw: "Sukura imiyoboro y'amazi." };
  const en = adviceMessage({ lang: 'en', crop: 'maize', signals: ['heavy_rain'], weather: { totalRainMm: 85.6 }, recommendation: rec });
  assert.equal(en, 'EcoRise - Maize: Heavy rain expected in the next 7 days (86 mm). Clear drainage channels. Did you do it? Reply 1 Yes, 2 Partly, 3 Not yet.');
  const rw = adviceMessage({ lang: 'rw', crop: 'beans', signals: [], weather: {}, recommendation: rec });
  assert.match(rw, /^EcoRise - Ibishyimbo: Inama/);
  assert.match(rw, /Subiza 1 Yego/);
});
