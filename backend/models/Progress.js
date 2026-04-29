const mongoose = require('mongoose');

const quizResultSchema = new mongoose.Schema({
  quizId: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz' },
  score: { type: Number, default: 0 },
  totalMarks: { type: Number, default: 0 },
  percentage: { type: Number, default: 0 },
  timeTaken: { type: Number, default: 0 }, // seconds
  submittedAt: { type: Date, default: Date.now },
});

const courseProgressSchema = new mongoose.Schema({
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
  lessonsCompleted: { type: Number, default: 0 },
  totalLessons: { type: Number, default: 0 },
  percentage: { type: Number, default: 0 },
  lastWatched: { type: Date, default: Date.now },
  completedLessonIds: [{ type: mongoose.Schema.Types.ObjectId }],
});

const progressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    enrolledCourses: [courseProgressSchema],
    quizHistory: [quizResultSchema],
    streak: {
      current: { type: Number, default: 0 },
      longest: { type: Number, default: 0 },
      lastStudyDate: { type: Date, default: null },
    },
    totalStudyTime: {
      type: Number, // minutes
      default: 0,
    },
    overallPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    weeklyData: [
      {
        week: { type: String }, // e.g. "2024-W12"
        minutesStudied: { type: Number, default: 0 },
        quizzesAttempted: { type: Number, default: 0 },
        avgScore: { type: Number, default: 0 },
      },
    ],
    subjectPerformance: [
      {
        subject: { type: String },
        totalAttempted: { type: Number, default: 0 },
        avgScore: { type: Number, default: 0 },
      },
    ],
  },
  { timestamps: true }
);

// Recalculate overallPercentage before save
progressSchema.pre('save', function (next) {
  if (this.enrolledCourses.length > 0) {
    const total = this.enrolledCourses.reduce((sum, c) => sum + c.percentage, 0);
    this.overallPercentage = Math.round(total / this.enrolledCourses.length);
  }
  next();
});

module.exports = mongoose.model('Progress', progressSchema);
