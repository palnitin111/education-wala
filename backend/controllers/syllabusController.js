const asyncHandler = require('express-async-handler');
const Syllabus = require('../models/Syllabus');
const syllabusTemplates = require('../utils/syllabusTemplates');

// @desc    Get syllabus for a user + exam (creates default if none exists)
// @route   GET /api/syllabus/:examType
// @access  Private
const getSyllabus = asyncHandler(async (req, res) => {
  const { examType } = req.params;
  let syllabus = await Syllabus.findOne({ userId: req.user._id, examType });

  if (!syllabus) {
    // Create from template for this exam
    const template = syllabusTemplates[examType] || [];
    syllabus = await Syllabus.create({
      userId: req.user._id,
      examType,
      sections: template,
    });
  }

  res.json({ success: true, data: syllabus });
});

// @desc    Toggle a topic's completion status
// @route   PUT /api/syllabus/update
// @access  Private
const updateSyllabus = asyncHandler(async (req, res) => {
  const { examType, sectionIndex, topicIndex, completed } = req.body;

  const syllabus = await Syllabus.findOne({ userId: req.user._id, examType });
  if (!syllabus) {
    res.status(404);
    throw new Error('Syllabus not found. Fetch it first via GET /api/syllabus/:examType');
  }

  const topic = syllabus.sections[sectionIndex]?.topics[topicIndex];
  if (!topic) {
    res.status(400);
    throw new Error('Invalid section or topic index.');
  }

  topic.completed = completed;
  topic.completedAt = completed ? Date.now() : null;

  // pre-save hook recalculates all percentages
  await syllabus.save();

  res.json({ success: true, data: syllabus });
});

module.exports = { getSyllabus, updateSyllabus };
