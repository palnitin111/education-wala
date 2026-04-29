const asyncHandler = require('express-async-handler');
const Subscription = require('../models/Subscription');
const User = require('../models/User');

// @desc    Get all subscription plans
// @route   GET /api/subscription/plans
// @access  Public
const getPlans = asyncHandler(async (req, res) => {
  const plans = await Subscription.find().sort({ monthlyPrice: 1 });
  res.json({ success: true, data: plans });
});

// @desc    Purchase / activate a subscription plan (mock — no payment gateway)
// @route   POST /api/subscription/buy
// @access  Private
const buyPlan = asyncHandler(async (req, res) => {
  const { planSlug, billingCycle } = req.body; // billingCycle: 'monthly' | 'yearly'

  const plan = await Subscription.findOne({ slug: planSlug });
  if (!plan) {
    res.status(404);
    throw new Error('Subscription plan not found.');
  }

  const now = new Date();
  const expiresAt = new Date(now);
  if (billingCycle === 'yearly') {
    expiresAt.setFullYear(expiresAt.getFullYear() + 1);
  } else {
    expiresAt.setMonth(expiresAt.getMonth() + 1);
  }

  // Update user's subscription
  const user = await User.findByIdAndUpdate(
    req.user._id,
    {
      'subscription.plan': planSlug,
      'subscription.expiresAt': expiresAt,
    },
    { new: true }
  );

  res.json({
    success: true,
    message: `Successfully subscribed to ${plan.name} plan!`,
    data: {
      plan: plan.name,
      slug: planSlug,
      billingCycle,
      price: billingCycle === 'yearly' ? plan.yearlyPrice : plan.monthlyPrice,
      expiresAt,
      subscription: user.subscription,
    },
  });
});

module.exports = { getPlans, buyPlan };
