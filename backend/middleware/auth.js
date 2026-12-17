const jwt = require('jsonwebtoken');
const User = require('../models/User');

function secret() {
  const s = process.env.JWT_SECRET;
  if (!s && process.env.NODE_ENV === 'production') throw new Error('JWT_SECRET must be set');
  return s || 'dev-only-secret-change-me';
}

function signToken(user) {
  return jwt.sign({ sub: String(user._id), role: user.role }, secret(), { expiresIn: '7d' });
}

async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Please log in' });
  try {
    const payload = jwt.verify(token, secret());
    const user = await User.findById(payload.sub);
    if (!user || !user.active) return res.status(401).json({ error: 'Account not active' });
    req.user = user;
    next();
  } catch {
    res.status(401).json({ error: 'Session expired, please log in again' });
  }
}

const requireRole = (...roles) => (req, res, next) =>
  roles.includes(req.user?.role) ? next() : res.status(403).json({ error: 'Not allowed for your role' });

// Which farmers a user may see:
// agent → own farmers, coop_lead → their cooperative, admin → everyone.
function farmerScope(user) {
  if (user.role === 'admin') return {};
  // A lead without a cooperative sees nothing (never "everything").
  if (user.role === 'coop_lead') return { cooperative: user.cooperative || '__none__' };
  return { agent: user._id };
}

module.exports = { signToken, requireAuth, requireRole, farmerScope };
