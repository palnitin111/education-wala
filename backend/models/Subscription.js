const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      enum: ['Basic', 'Pro', 'Elite'],
      unique: true,
    },
    slug: {
      type: String,
      required: true,
      enum: ['basic', 'pro', 'elite'],
      unique: true,
    },
    monthlyPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    yearlyPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    features: [
      {
        text: { type: String, required: true },
        included: { type: Boolean, default: true },
      },
    ],
    isPopular: {
      type: Boolean,
      default: false,
    },
    badge: {
      type: String,
      default: '', // e.g. "MOST POPULAR"
    },
    icon: {
      type: String,
      default: 'school', // Material icon name
    },
    description: {
      type: String,
      default: '',
    },
    maxCourses: {
      type: Number,
      default: -1, // -1 = unlimited
    },
    hasLiveClasses: {
      type: Boolean,
      default: false,
    },
    hasPYQ: {
      type: Boolean,
      default: false,
    },
    hasMockTests: {
      type: Boolean,
      default: false,
    },
    hasDownloads: {
      type: Boolean,
      default: false,
    },
    hasMentorship: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Subscription', subscriptionSchema);
