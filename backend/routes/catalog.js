const router = require('express').Router();
const { CROPS, PRACTICES, PRACTICE_STATUSES, SECTORS } = require('../config/catalog');
const { requireAuth } = require('../middleware/auth');

router.get('/', requireAuth, (_req, res) =>
  res.json({ crops: CROPS, practices: PRACTICES, statuses: PRACTICE_STATUSES, sectors: SECTORS })
);

module.exports = router;
