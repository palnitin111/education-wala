const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true,
  },
  options: {
    type: [String],
    required: true,
    validate: [arr => arr.length === 4, 'Each question must have exactly 4 options'],
  },
  correctAnswer: {
    type: Number, // index 0–3 of options array
    required: true,
    min: 0,
    max: 3,
  },
  explanation: {
    type: String,
    default: '',
  },
  marks: {
    type: Number,
    default: 4,
  },
  negativeMarks: {
    type: Number,
    default: 1,
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    default: 'Medium',
  },
});

const quizSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Quiz title is required'],
      trim: true,
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    examType: {
      type: String,
      enum: ['JEE', 'UPSC', 'CA', 'NDA', 'SSC', 'GATE', 'NEET', 'Other'],
      required: true,
    },
    subject: {
      type: String,
      required: true,
    },
    questions: [questionSchema],
    duration: {
      type: Number, // minutes
      required: true,
      default: 30,
    },
    totalMarks: {
      type: Number,
      default: 0,
    },
    passingMarks: {
      type: Number,
      default: 0,
    },
    instructions: {
      type: String,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Auto-calc totalMarks from questions
quizSchema.pre('save', function (next) {
  this.totalMarks = this.questions.reduce((sum, q) => sum + q.marks, 0);
  this.passingMarks = Math.ceil(this.totalMarks * 0.33); // 33% passing
  next();
});

module.exports = mongoose.model('Quiz', quizSchema);
