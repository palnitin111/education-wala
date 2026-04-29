const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema({
  title: { type: String, required: true },
  duration: { type: String, default: '0:00' }, // e.g. "45:30"
  videoUrl: { type: String, default: '' },
  isFree: { type: Boolean, default: false },
  order: { type: Number, default: 0 },
});

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Course title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Course description is required'],
    },
    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Faculty',
      required: true,
    },
    examType: {
      type: String,
      required: true,
      enum: ['JEE', 'UPSC', 'CA', 'NDA', 'SSC', 'GATE', 'NEET', 'Classes 6-12', 'Other'],
    },
    subject: {
      type: String,
      required: true,
      trim: true,
    },
    language: {
      type: String,
      enum: ['Hindi', 'English', 'Hinglish'],
      default: 'Hinglish',
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    originalPrice: {
      type: Number,
      default: 0,
    },
    thumbnail: {
      type: String,
      default: '',
    },
    duration: {
      type: String,
      default: '0 hours', // e.g. "120 hours"
    },
    totalLessons: {
      type: Number,
      default: 0,
    },
    lessons: [lessonSchema],
    enrolledCount: {
      type: Number,
      default: 0,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    ratingCount: {
      type: Number,
      default: 0,
    },
    level: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    tags: [{ type: String }],
    isPublished: {
      type: Boolean,
      default: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Index for filtering
courseSchema.index({ examType: 1, subject: 1, language: 1, price: 1 });

module.exports = mongoose.model('Course', courseSchema);
