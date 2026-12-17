const router = require('express').Router();
const mongoose = require('mongoose');
const Advisory = require('../models/Advisory');
const PracticeLog = require('../models/PracticeLog');
const Farmer = require('../models/Farmer');
const { CROPS } = require('../config/catalog');
const { requireAuth, requireRole, farmerScope } = require('../middleware/auth');
const { generateRecommendations } = require('../services/rules');
const { getForecast } = require('../services/weather');
const { summarize } = require('../services/llm');
const { findInScope } = require('./farmers');
const { wrap, httpError } = require('./util');

router.use(requireAuth);

// Generate advice for one farmer + crop: forecast → rules → (optional) AI wording.
router.post('/', requireRole('agent', 'admin'), wrap(async (req, res) => {
  const { farmerId, crop } = req.body || {};
  const farmer = await findInScope(req.user, farmerId);
  if (!farmer.crops.includes(crop)) throw httpError(400, 'This farmer does not grow that crop');

  const weather = await getForecast(farmer.sector);
  const { season, signals, recommendations } = generateRecommendations({ crop, forecast: weather });
  const summary = await summarize({ cropName: CROPS[crop].en, recommendations });

  const advisory = await Advisory.create({
    farmer: farmer._id,
    agent: farmer.agent._id,
    crop,
    sector: farmer.sector,
    season,
    weather,
    signals,
    recommendations,
    ...summary,
  });

  // Start tracking each recommended practice the farmer is not tracked for yet,
  // without overwriting an existing status (e.g. already "adopted").
  const existing = await PracticeLog.distinct('practice', { farmer: farmer._id });
  const fresh = recommendations.filter((r) => !existing.includes(r.practice));
  if (fresh.length) {
    await PracticeLog.insertMany(fresh.map((r) => ({
      farmer: farmer._id, agent: farmer.agent._id, advisory: advisory._id, practice: r.practice, status: 'recommended',
    })));
  }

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
router.patch('/:id/deliver', requireRole('agent', 'admin'), wrap(async (req, res) => {
  const advisory = await findAdvisory(req.user, req.params.id);
  advisory.deliveredAt = advisory.deliveredAt || new Date();
  await advisory.save();
  res.json(advisory);
}));

// Farmer's rating of the advice (1–5), recorded by the agent.
router.patch('/:id/feedback', requireRole('agent', 'admin'), wrap(async (req, res) => {
  const rating = Number(req.body?.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw httpError(400, 'Rating must be 1 to 5');
  const advisory = await findAdvisory(req.user, req.params.id);
  advisory.feedbackRating = rating;
  advisory.feedbackComment = req.body.comment ? String(req.body.comment).slice(0, 500) : undefined;
  await advisory.save();
  res.json(advisory);
}));

module.exports = router;
