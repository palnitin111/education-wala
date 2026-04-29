const express = require('express');
const router = express.Router();
const { getPYQs, getPYQById, createPYQ } = require('../controllers/pyqController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/',    getPYQs);
router.get('/:id', getPYQById);
router.post('/',   protect, authorize('admin'), createPYQ);

module.exports = router;
