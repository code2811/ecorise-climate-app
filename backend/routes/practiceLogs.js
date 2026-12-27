const router = require('express').Router();
const PracticeLog = require('../models/PracticeLog');
const Farmer = require('../models/Farmer');
const { requireAuth, requireRole, farmerScope } = require('../middleware/auth');
const { findInScope } = require('./farmers');
const { wrap, httpError, pick } = require('./util');

router.use(requireAuth);

router.get('/', wrap(async (req, res) => {
  const farmerIds = await Farmer.find(farmerScope(req.user)).distinct('_id');
  const filter = { farmer: { $in: farmerIds } };
  if (req.query.farmerId) {
    if (!farmerIds.some((id) => String(id) === String(req.query.farmerId))) throw httpError(404, 'Farmer not found');
    filter.farmer = req.query.farmerId;
  }
  res.json(await PracticeLog.find(filter).populate('agent', 'name').sort({ visitDate: -1, createdAt: -1 }).limit(500));
}));

// Agent records what they found on a visit.
router.post('/', requireRole('agent', 'admin', 'coop_lead'), wrap(async (req, res) => {
  const farmer = await findInScope(req.user, req.body?.farmerId);
  const data = pick(req.body, ['practice', 'status', 'notes', 'visitDate', 'advisory']);
  if (data.visitDate && new Date(data.visitDate) > new Date()) throw httpError(400, 'Visit date cannot be in the future');
  const log = await PracticeLog.create({
    ...data,
    verified: req.body.verified === true,
    farmer: farmer._id,
    agent: req.user.role === 'agent' ? req.user._id : farmer.agent?._id,
    source: 'web',
  });
  res.status(201).json(log);
}));

module.exports = router;
