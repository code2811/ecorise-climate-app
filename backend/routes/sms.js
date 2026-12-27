const router = require('express').Router();
const Farmer = require('../models/Farmer');
const SmsMessage = require('../models/SmsMessage');
const { requireAuth, requireRole, farmerScope } = require('../middleware/auth');
const { handleInbound } = require('../services/sms/inbound');
const { normalizePhone } = require('../services/sms/conversation');
const { sendAdviceSms } = require('../services/advice');
const { smsMode } = require('../services/sms/provider');
const { wrap, httpError } = require('./util');

// Shared-secret check for calls from outside (the SMS provider, a scheduler).
const keyOk = (req, name) => {
  const expected = process.env[name];
  if (!expected) return process.env.NODE_ENV !== 'production';
  return req.query.key === expected;
};

// Incoming SMS from Africa's Talking (form fields: from, text, to, date, id, linkId).
router.post('/incoming', wrap(async (req, res) => {
  if (!keyOk(req, 'SMS_WEBHOOK_KEY')) throw httpError(403, 'Forbidden');
  await handleInbound({ from: req.body.from, text: req.body.text });
  res.status(200).send('OK');
}));

// Weekly advice for every active farmer, called by a scheduler.
async function sendWeekly(filter) {
  const farmers = await Farmer.find({ ...filter, status: 'active', phone: { $type: 'string' } });
  let sent = 0;
  let failed = 0;
  for (const farmer of farmers) {
    try {
      const { message } = await sendAdviceSms(farmer);
      if (message.status === 'failed') failed += 1; else sent += 1;
    } catch (err) {
      failed += 1;
      console.warn(`Weekly advice for ${farmer._id} failed: ${err.message}`);
    }
  }
  return { farmers: farmers.length, sent, failed };
}

router.post('/weekly', wrap(async (req, res) => {
  if (!keyOk(req, 'CRON_KEY')) throw httpError(403, 'Forbidden');
  res.json(await sendWeekly({}));
}));

router.use(requireAuth);

router.get('/status', (_req, res) => res.json({ mode: smsMode() }));

// The in-app phone: act as a farmer's phone without sending real SMS.
router.post('/simulate', requireRole('admin', 'coop_lead'), wrap(async (req, res) => {
  const phone = normalizePhone(req.body?.phone);
  if (!phone) throw httpError(400, 'Enter a phone number like 0788 123 456');
  if (!req.body.text || !String(req.body.text).trim()) throw httpError(400, 'Type a message');
  const existing = await Farmer.findOne({ phone });
  if (existing && existing.source !== 'sms') {
    // Never pretend to be a real farmer registered on the website.
    throw httpError(400, 'That number belongs to a registered farmer. Use a test number like 0700 000 001.');
  }
  const { farmer } = await handleInbound({ from: phone, text: req.body.text, simulate: true });
  const messages = await SmsMessage.find({ phone }).sort({ createdAt: 1 }).limit(200);
  res.json({ farmer, messages });
}));

// One conversation, by phone or farmer.
router.get('/messages', wrap(async (req, res) => {
  let filter;
  if (req.query.farmerId) {
    const farmer = await Farmer.findOne({ _id: req.query.farmerId, ...farmerScope(req.user) }).catch(() => null);
    if (!farmer) throw httpError(404, 'Farmer not found');
    filter = { $or: [{ farmer: farmer._id }, ...(farmer.phone ? [{ phone: farmer.phone }] : [])] };
  } else if (req.query.phone) {
    if (!['admin', 'coop_lead'].includes(req.user.role)) throw httpError(403, 'Not allowed for your role');
    const phone = normalizePhone(req.query.phone);
    if (!phone) throw httpError(400, 'Invalid phone number');
    filter = { phone };
  } else {
    throw httpError(400, 'Choose a farmer or phone number');
  }
  res.json(await SmsMessage.find(filter).sort({ createdAt: 1 }).limit(200));
}));

// Send advice now to one farmer.
router.post('/send/:farmerId', requireRole('admin', 'coop_lead', 'agent'), wrap(async (req, res) => {
  const farmer = await Farmer.findOne({ _id: req.params.farmerId, ...farmerScope(req.user) }).catch(() => null);
  if (!farmer) throw httpError(404, 'Farmer not found');
  if (!farmer.phone || farmer.status !== 'active') throw httpError(400, 'This farmer is not signed up for SMS');
  const { advisory, message } = await sendAdviceSms(farmer, { crop: req.body?.crop });
  res.json({ advisory, message });
}));

// Send this week's advice to every active farmer the user can see.
router.post('/broadcast', requireRole('admin', 'coop_lead'), wrap(async (req, res) => {
  res.json(await sendWeekly(farmerScope(req.user)));
}));

module.exports = router;
