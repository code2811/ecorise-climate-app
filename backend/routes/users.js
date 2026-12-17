// Admin-only: create and manage agent / cooperative lead accounts.
const router = require('express').Router();
const User = require('../models/User');
const { requireAuth, requireRole } = require('../middleware/auth');
const { wrap, httpError, pick } = require('./util');

router.use(requireAuth, requireRole('admin'));

router.get('/', wrap(async (req, res) => {
  const filter = req.query.role ? { role: req.query.role } : {};
  res.json(await User.find(filter).sort({ role: 1, name: 1 }));
}));

router.post('/', wrap(async (req, res) => {
  const { password } = req.body || {};
  if (!password || String(password).length < 8) throw httpError(400, 'Password must be at least 8 characters');
  const data = pick(req.body, ['name', 'email', 'role', 'phone', 'cooperative', 'sector']);
  const user = await User.create({ ...data, passwordHash: await User.hashPassword(String(password)) });
  res.status(201).json(user);
}));

router.patch('/:id', wrap(async (req, res) => {
  const updates = pick(req.body, ['name', 'phone', 'cooperative', 'sector', 'active', 'role']);
  if (req.body.password) {
    if (String(req.body.password).length < 8) throw httpError(400, 'Password must be at least 8 characters');
    updates.passwordHash = await User.hashPassword(String(req.body.password));
  }
  if (String(req.params.id) === String(req.user._id) && (updates.active === false || (updates.role && updates.role !== 'admin'))) {
    throw httpError(400, 'You cannot deactivate or demote your own account');
  }
  const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
  if (!user) throw httpError(404, 'User not found');
  res.json(user);
}));

module.exports = router;
