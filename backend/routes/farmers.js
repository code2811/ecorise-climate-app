const router = require('express').Router();
const mongoose = require('mongoose');
const Farmer = require('../models/Farmer');
const Advisory = require('../models/Advisory');
const PracticeLog = require('../models/PracticeLog');
const User = require('../models/User');
const { requireAuth, requireRole, farmerScope } = require('../middleware/auth');
const { wrap, httpError, pick } = require('./util');

const FIELDS = ['fullName', 'phone', 'gender', 'village', 'cell', 'sector', 'crops', 'plotSizeHa', 'notes'];

router.use(requireAuth);

// Load a farmer only if the current user is allowed to see it.
async function findInScope(user, id) {
  if (!id || !mongoose.isValidObjectId(id)) throw httpError(404, 'Farmer not found');
  const farmer = await Farmer.findOne({ _id: id, ...farmerScope(user) }).populate('agent', 'name phone');
  if (!farmer) throw httpError(404, 'Farmer not found');
  return farmer;
}

router.get('/', wrap(async (req, res) => {
  const filter = { ...farmerScope(req.user) };
  if (req.query.q) {
    const safe = String(req.query.q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.fullName = new RegExp(safe, 'i');
  }
  if (req.query.sector) filter.sector = String(req.query.sector);
  const farmers = await Farmer.find(filter).populate('agent', 'name').sort({ createdAt: -1 }).limit(500);
  res.json(farmers);
}));

router.post('/', requireRole('agent', 'admin'), wrap(async (req, res) => {
  let agent = req.user;
  if (req.user.role === 'admin') {
    agent = await User.findOne({ _id: req.body.agentId, role: 'agent' });
    if (!agent) throw httpError(400, 'Choose an agent for this farmer');
  }
  const farmer = await Farmer.create({
    ...pick(req.body, FIELDS),
    consentGiven: req.body.consentGiven === true,
    agent: agent._id,
    cooperative: agent.cooperative,
  });
  res.status(201).json(farmer);
}));

router.get('/:id', wrap(async (req, res) => {
  res.json(await findInScope(req.user, req.params.id));
}));

router.patch('/:id', requireRole('agent', 'admin'), wrap(async (req, res) => {
  const farmer = await findInScope(req.user, req.params.id);
  Object.assign(farmer, pick(req.body, FIELDS));
  await farmer.save();
  res.json(farmer);
}));

// Removes the farmer and all their records (e.g. if consent is withdrawn).
router.delete('/:id', requireRole('admin'), wrap(async (req, res) => {
  const farmer = await findInScope(req.user, req.params.id);
  await Promise.all([
    Advisory.deleteMany({ farmer: farmer._id }),
    PracticeLog.deleteMany({ farmer: farmer._id }),
    farmer.deleteOne(),
  ]);
  res.status(204).end();
}));

module.exports = Object.assign(router, { findInScope });
