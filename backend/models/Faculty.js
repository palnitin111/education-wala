const mongoose = require('mongoose');

const facultySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Faculty name is required'],
      trim: true,
    },
    role: {
      type: String,
      required: true,
      trim: true, // e.g. "Senior IIT-JEE Mathematics Faculty"
    },
    bio: {
      type: String,
      default: '',
    },
    examTags: {
      type: [String], // e.g. ['JEE', 'GATE']
      default: [],
    },
    subjectTags: {
      type: [String], // e.g. ['Mathematics', 'Physics']
      default: [],
    },
    avatar: {
      type: String,
      default: '',
    },
    avatarBg: {
      type: String,
      default: '#0A1628', // Navy fallback
    },
    avatarInitials: {
      type: String,
      default: '',
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    studentCount: {
      type: Number,
      default: 0,
    },
    courseCount: {
      type: Number,
      default: 0,
    },
    experience: {
      type: String,
      default: '1+ years', // e.g. "12+ years"
    },
    qualifications: {
      type: [String],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    linkedUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

facultySchema.index({ examTags: 1, rating: -1 });

module.exports = mongoose.model('Faculty', facultySchema);
