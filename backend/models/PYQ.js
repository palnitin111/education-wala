const mongoose = require('mongoose');

const pyqSchema = new mongoose.Schema(
  {
    exam: {
      type: String,
      required: true,
      enum: ['JEE', 'UPSC', 'CA', 'NDA', 'SSC', 'GATE', 'NEET', 'Other'],
    },
    year: {
      type: Number,
      required: true,
      min: 1990,
      max: new Date().getFullYear(),
    },
    paper: {
      type: String,
      default: '', // e.g. "Paper 1", "Mains", "Prelims"
    },
    subject: {
      type: String,
      required: true,
      trim: true,
    },
    topic: {
      type: String,
      default: '',
    },
    question: {
      type: String,
      required: [true, 'Question text is required'],
    },
    options: {
      type: [String],
      validate: [arr => arr.length === 4, 'PYQ must have exactly 4 options'],
    },
    correctAnswer: {
      type: Number, // index 0–3
      required: true,
      min: 0,
      max: 3,
    },
    explanation: {
      type: String,
      default: '',
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Medium',
    },
    marks: {
      type: Number,
      default: 2,
    },
    isVerified: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Compound index for fast filtering
pyqSchema.index({ exam: 1, year: -1, subject: 1, difficulty: 1 });

module.exports = mongoose.model('PYQ', pyqSchema);
