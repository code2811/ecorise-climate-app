const express = require('express');
const router = express.Router();
const multer = require('multer');
const wastesnapController = require('../controllers/wastesnapController');

const upload = multer({ dest: 'uploads/' });

router.post('/analyze', upload.single('image'), wastesnapController.analyzeWaste);
router.get('/history/:userId', wastesnapController.getHistory);

module.exports = router;
