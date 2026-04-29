const mongoose = require('mongoose');

const topicSchema = new mongoose.Schema({
  name: { type: String, required: true },
  completed: { type: Boolean, default: false },
  completedAt: { type: Date, default: null },
  importance: {
    type: String,
    enum: ['High', 'Medium', 'Low'],
    default: 'Medium',
  },
});

const sectionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  topics: [topicSchema],
  completedCount: { type: Number, default: 0 },
  totalCount: { type: Number, default: 0 },
  percentage: { type: Number, default: 0 },
});

const syllabusSchema = new mongoose.Schema(
  {
    examType: {
      type: String,
      required: true,
      enum: ['JEE', 'UPSC', 'CA', 'NDA', 'SSC', 'GATE', 'NEET', 'Other'],
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    sections: [sectionSchema],
    overallPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
  },
  { timestamps: true }
);

// Unique per user + exam combination
syllabusSchema.index({ userId: 1, examType: 1 }, { unique: true });

// Recalculate percentages before save
syllabusSchema.pre('save', function (next) {
  let totalTopics = 0;
  let completedTopics = 0;

  this.sections.forEach((section) => {
    section.totalCount = section.topics.length;
    section.completedCount = section.topics.filter((t) => t.completed).length;
    section.percentage =
      section.totalCount > 0
        ? Math.round((section.completedCount / section.totalCount) * 100)
        : 0;
    totalTopics += section.totalCount;
    completedTopics += section.completedCount;
  });

  this.overallPercentage =
    totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

  next();
});

module.exports = mongoose.model('Syllabus', syllabusSchema);
