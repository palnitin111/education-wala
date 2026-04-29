const asyncHandler = require('express-async-handler');
const PYQ = require('../models/PYQ');

// @desc    Get all PYQs with filters and pagination
// @route   GET /api/pyq
// @access  Public
const getPYQs = asyncHandler(async (req, res) => {
  const { exam, year, subject, difficulty, page = 1, limit = 20 } = req.query;

  const filter = {};
  if (exam)       filter.exam       = exam;
  if (year)       filter.year       = Number(year);
  if (subject)    filter.subject    = new RegExp(subject, 'i');
  if (difficulty) filter.difficulty = difficulty;

  const skip = (Number(page) - 1) * Number(limit);
  const total = await PYQ.countDocuments(filter);
  const pyqs = await PYQ.find(filter)
    .sort({ year: -1, exam: 1 })
    .skip(skip)
    .limit(Number(limit))
    .select('-explanation'); // hide explanation in list view

  res.json({
    success: true,
    total,
    page: Number(page),
    pages: Math.ceil(total / Number(limit)),
    data: pyqs,
  });
});

// @desc    Get single PYQ with full answer + explanation
// @route   GET /api/pyq/:id
// @access  Public
const getPYQById = asyncHandler(async (req, res) => {
  const pyq = await PYQ.findById(req.params.id);
  if (!pyq) {
    res.status(404);
    throw new Error('PYQ not found.');
  }
  res.json({ success: true, data: pyq });
});

// @desc    Create PYQ (admin only)
// @route   POST /api/pyq
// @access  Private (admin)
const createPYQ = asyncHandler(async (req, res) => {
  const pyq = await PYQ.create(req.body);
  res.status(201).json({ success: true, data: pyq });
});

module.exports = { getPYQs, getPYQById, createPYQ };
