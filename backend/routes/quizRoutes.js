const express = require('express');
const router = express.Router();
const { getQuizByCourse, submitQuiz, getQuizResults } = require('../controllers/quizController');
const { protect } = require('../middleware/authMiddleware');

// NOTE: /results/:userId must come BEFORE /:courseId to avoid route collision
router.get('/results/:userId', protect, getQuizResults);
router.get('/:courseId',       protect, getQuizByCourse);
router.post('/submit',         protect, submitQuiz);

module.exports = router;
