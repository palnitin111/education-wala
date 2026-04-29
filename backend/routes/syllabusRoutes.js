const express = require('express');
const router = express.Router();
const { getSyllabus, updateSyllabus } = require('../controllers/syllabusController');
const { protect } = require('../middleware/authMiddleware');

// update must come before /:examType to avoid collision
router.put('/update',        protect, updateSyllabus);
router.get('/:examType',     protect, getSyllabus);

module.exports = router;
