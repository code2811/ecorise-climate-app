const express = require('express');
const router = express.Router();
const ecobotController = require('../controllers/ecobotController');

router.post('/chat', ecobotController.chat);

module.exports = router;
