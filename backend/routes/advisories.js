const router = require('express').Router();
const mongoose = require('mongoose');
const Advisory = require('../models/Advisory');
const Farmer = require('../models/Farmer');
const { requireAuth, requireRole, farmerScope } = require('../middleware/auth');
const { createAdvisory, sendAdviceSms } = require('../services/advice');
const { findInScope } = require('./farmers');
const { wrap, httpError } = require('./util');

router.use(requireAuth);

// Generate advice for one farmer + crop: forecast → rules → (optional) AI wording.
// With sendSms: true, the top recommendation also goes to the farmer by SMS.
router.post('/', requireRole('agent', 'admin', 'coop_lead'), wrap(async (req, res) => {
  const { farmerId, crop, sendSms } = req.body || {};
  const farmer = await findInScope(req.user, farmerId);
  if (!farmer.crops.includes(crop)) throw httpError(400, 'This farmer does not grow that crop');
  if (sendSms && (!farmer.phone || farmer.status !== 'active')) {
    throw httpError(400, 'This farmer has no active phone number for SMS');
  }
  let advisory = await createAdvisory(farmer, crop, { channel: sendSms ? 'sms' : 'web' });
  if (sendSms) ({ advisory } = await sendAdviceSms(farmer, { advisory }));
  res.status(201).json(advisory);
}));

router.get('/', wrap(async (req, res) => {
  const farmerIds = await Farmer.find(farmerScope(req.user)).distinct('_id');
  const filter = { farmer: { $in: farmerIds } };
  if (req.query.farmerId) {
    if (!farmerIds.some((id) => String(id) === String(req.query.farmerId))) throw httpError(404, 'Farmer not found');
    filter.farmer = req.query.farmerId;
  }
  res.json(await Advisory.find(filter).populate('farmer', 'fullName').sort({ createdAt: -1 }).limit(200));
}));

async function findAdvisory(user, id) {
  if (!mongoose.isValidObjectId(id)) throw httpError(404, 'Advisory not found');
  const advisory = await Advisory.findById(id);
  if (!advisory) throw httpError(404, 'Advisory not found');
  await findInScope(user, advisory.farmer); // throws if not allowed
  return advisory;
}

// Agent confirms the advice was relayed to the farmer.
router.patch('/:id/deliver', requireRole('agent', 'admin', 'coop_lead'), wrap(async (req, res) => {
  const advisory = await findAdvisory(req.user, req.params.id);
  advisory.deliveredAt = advisory.deliveredAt || new Date();
  await advisory.save();
  res.json(advisory);
}));

// Farmer's rating of the advice (1–5), recorded by the agent.
router.patch('/:id/feedback', requireRole('agent', 'admin', 'coop_lead'), wrap(async (req, res) => {
  const rating = Number(req.body?.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw httpError(400, 'Rating must be 1 to 5');
  const advisory = await findAdvisory(req.user, req.params.id);
  advisory.feedbackRating = rating;
  advisory.feedbackComment = req.body.comment ? String(req.body.comment).slice(0, 500) : undefined;
  await advisory.save();
  res.json(advisory);
}));

module.exports = router;
