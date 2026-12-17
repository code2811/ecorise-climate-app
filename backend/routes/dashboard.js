const router = require('express').Router();
const Farmer = require('../models/Farmer');
const Advisory = require('../models/Advisory');
const PracticeLog = require('../models/PracticeLog');
const User = require('../models/User');
const { requireAuth, farmerScope } = require('../middleware/auth');
const { computeStats } = require('../services/stats');
const { wrap } = require('./util');

router.get('/', requireAuth, wrap(async (req, res) => {
  const farmers = await Farmer.find(farmerScope(req.user)).select('_id agent gender').lean();
  const ids = farmers.map((f) => f._id);

  let agentFilter = { role: 'agent' };
  if (req.user.role === 'coop_lead') agentFilter.cooperative = req.user.cooperative || '__none__';
  if (req.user.role === 'agent') agentFilter = { _id: req.user._id };

  const [advisories, logs, agents] = await Promise.all([
    Advisory.find({ farmer: { $in: ids } }).select('agent deliveredAt feedbackRating').lean(),
    PracticeLog.find({ farmer: { $in: ids } }).select('farmer agent practice status verified visitDate createdAt').lean(),
    User.find(agentFilter).select('name').lean(),
  ]);

  res.json(computeStats({ farmers, advisories, logs, agents }));
}));

module.exports = router;
