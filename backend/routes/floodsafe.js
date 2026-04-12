const express = require('express');
const router = express.Router();
const floodsafeController = require('../controllers/floodsafeController');

router.post('/alerts', floodsafeController.getWeatherAlerts);
router.get('/logs/:userId', floodsafeController.getAlertLogs);

module.exports = router;
