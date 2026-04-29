const express = require('express');
const router = express.Router();
const { getPlans, buyPlan } = require('../controllers/subscriptionController');
const { protect } = require('../middleware/authMiddleware');

router.get('/plans', getPlans);
router.post('/buy',  protect, buyPlan);

module.exports = router;
