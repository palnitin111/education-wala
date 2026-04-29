const asyncHandler = require('express-async-handler');
const Course = require('../models/Course');

// @desc    Get all courses with filters
// @route   GET /api/courses
// @access  Public
const getCourses = asyncHandler(async (req, res) => {
  const { exam, subject, language, minPrice, maxPrice, featured, page = 1, limit = 12 } = req.query;

  const filter = { isPublished: true };
  if (exam)     filter.examType = exam;
  if (subject)  filter.subject  = new RegExp(subject, 'i');
  if (language) filter.language = language;
  if (featured) filter.isFeatured = featured === 'true';
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  const skip = (Number(page) - 1) * Number(limit);
  const total = await Course.countDocuments(filter);
  const courses = await Course.find(filter)
    .populate('instructor', 'name role avatar avatarInitials avatarBg rating')
    .sort({ isFeatured: -1, enrolledCount: -1, createdAt: -1 })
    .skip(skip)
    .limit(Number(limit));

  res.json({
    success: true,
    total,
    page: Number(page),
    pages: Math.ceil(total / Number(limit)),
    data: courses,
  });
});

// @desc    Get single course
// @route   GET /api/courses/:id
// @access  Public
const getCourseById = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id)
    .populate('instructor', 'name role avatar avatarInitials avatarBg rating studentCount experience bio');

  if (!course) {
    res.status(404);
    throw new Error('Course not found.');
  }
  res.json({ success: true, data: course });
});

// @desc    Create course
// @route   POST /api/courses
// @access  Private (teacher/admin)
const createCourse = asyncHandler(async (req, res) => {
  const course = await Course.create({ ...req.body });
  res.status(201).json({ success: true, data: course });
});

// @desc    Update course
// @route   PUT /api/courses/:id
// @access  Private (teacher/admin)
const updateCourse = asyncHandler(async (req, res) => {
  const course = await Course.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!course) {
    res.status(404);
    throw new Error('Course not found.');
  }
  res.json({ success: true, data: course });
});

// @desc    Delete course
// @route   DELETE /api/courses/:id
// @access  Private (admin)
const deleteCourse = asyncHandler(async (req, res) => {
  const course = await Course.findByIdAndDelete(req.params.id);
  if (!course) {
    res.status(404);
    throw new Error('Course not found.');
  }
  res.json({ success: true, message: 'Course deleted successfully.' });
});

module.exports = { getCourses, getCourseById, createCourse, updateCourse, deleteCourse };
