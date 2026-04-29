const express = require('express');
const router = express.Router();
const { getProgress, updateProgress, getProgressReport } = require('../controllers/progressController');
const { protect } = require('../middleware/authMiddleware');

// report route must come before /:userId to avoid collision
router.get('/:userId/report', protect, getProgressReport);
router.get('/:userId',        protect, getProgress);
router.put('/:userId',        protect, updateProgress);

module.exports = router;
