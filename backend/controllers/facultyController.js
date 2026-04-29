const asyncHandler = require('express-async-handler');
const Faculty = require('../models/Faculty');

// @desc    Get all faculty with optional filters
// @route   GET /api/faculty
// @access  Public
const getFaculty = asyncHandler(async (req, res) => {
  const { exam, subject, sort = '-rating' } = req.query;

  const filter = { isActive: true };
  if (exam)    filter.examTags    = { $in: [exam] };
  if (subject) filter.subjectTags = { $in: [subject] };

  const faculty = await Faculty.find(filter).sort(sort);

  res.json({ success: true, count: faculty.length, data: faculty });
});

// @desc    Get single faculty profile
// @route   GET /api/faculty/:id
// @access  Public
const getFacultyById = asyncHandler(async (req, res) => {
  const faculty = await Faculty.findById(req.params.id);
  if (!faculty) {
    res.status(404);
    throw new Error('Faculty member not found.');
  }
  res.json({ success: true, data: faculty });
});

// @desc    Create faculty profile
// @route   POST /api/faculty
// @access  Private (admin)
const createFaculty = asyncHandler(async (req, res) => {
  const faculty = await Faculty.create(req.body);
  res.status(201).json({ success: true, data: faculty });
});

// @desc    Update faculty profile
// @route   PUT /api/faculty/:id
// @access  Private (admin)
const updateFaculty = asyncHandler(async (req, res) => {
  const faculty = await Faculty.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!faculty) {
    res.status(404);
    throw new Error('Faculty member not found.');
  }
  res.json({ success: true, data: faculty });
});

module.exports = { getFaculty, getFacultyById, createFaculty, updateFaculty };
