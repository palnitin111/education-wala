const asyncHandler = require('express-async-handler');
const Progress = require('../models/Progress');

// @desc    Get full progress data for a user
// @route   GET /api/progress/:userId
// @access  Private
const getProgress = asyncHandler(async (req, res) => {
  let progress = await Progress.findOne({ userId: req.params.userId })
    .populate('enrolledCourses.courseId', 'title examType subject thumbnail');

  if (!progress) {
    // Return empty progress structure if none found
    return res.json({
      success: true,
      data: {
        enrolledCourses: [],
        quizHistory: [],
        streak: { current: 0, longest: 0 },
        totalStudyTime: 0,
        overallPercentage: 0,
        weeklyData: [],
        subjectPerformance: [],
      },
    });
  }
  res.json({ success: true, data: progress });
});

// @desc    Update progress after completing a lesson or quiz
// @route   PUT /api/progress/:userId
// @access  Private
const updateProgress = asyncHandler(async (req, res) => {
  const { courseId, lessonId, minutesStudied } = req.body;

  let progress = await Progress.findOne({ userId: req.params.userId });

  if (!progress) {
    progress = new Progress({ userId: req.params.userId, enrolledCourses: [] });
  }

  // Find or create course entry
  let courseEntry = progress.enrolledCourses.find(
    (c) => c.courseId.toString() === courseId
  );

  if (!courseEntry) {
    const Course = require('../models/Course');
    const course = await Course.findById(courseId);
    courseEntry = {
      courseId,
      lessonsCompleted: 0,
      totalLessons: course ? course.totalLessons : 0,
      percentage: 0,
      completedLessonIds: [],
    };
    progress.enrolledCourses.push(courseEntry);
    courseEntry = progress.enrolledCourses[progress.enrolledCourses.length - 1];
  }

  // Mark lesson complete (avoid duplicates)
  if (lessonId && !courseEntry.completedLessonIds.includes(lessonId)) {
    courseEntry.completedLessonIds.push(lessonId);
    courseEntry.lessonsCompleted = courseEntry.completedLessonIds.length;
    if (courseEntry.totalLessons > 0) {
      courseEntry.percentage = Math.round(
        (courseEntry.lessonsCompleted / courseEntry.totalLessons) * 100
      );
    }
    courseEntry.lastWatched = Date.now();
  }

  // Add study time
  if (minutesStudied) {
    progress.totalStudyTime += minutesStudied;
  }

  // Update streak
  const today = new Date().toDateString();
  const lastDate = progress.streak.lastStudyDate
    ? new Date(progress.streak.lastStudyDate).toDateString()
    : null;

  if (lastDate !== today) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    if (lastDate === yesterday.toDateString()) {
      progress.streak.current += 1;
    } else {
      progress.streak.current = 1;
    }
    if (progress.streak.current > progress.streak.longest) {
      progress.streak.longest = progress.streak.current;
    }
    progress.streak.lastStudyDate = Date.now();
  }

  await progress.save();
  res.json({ success: true, data: progress });
});

// @desc    Get aggregated progress report for download
// @route   GET /api/progress/:userId/report
// @access  Private
const getProgressReport = asyncHandler(async (req, res) => {
  const progress = await Progress.findOne({ userId: req.params.userId })
    .populate('enrolledCourses.courseId', 'title examType subject')
    .populate('quizHistory.quizId', 'title examType subject');

  if (!progress) {
    res.status(404);
    throw new Error('No progress data found for this user.');
  }

  const report = {
    generatedAt: new Date().toISOString(),
    userId: req.params.userId,
    overallPercentage: progress.overallPercentage,
    totalStudyTime: progress.totalStudyTime,
    streak: progress.streak,
    coursesEnrolled: progress.enrolledCourses.length,
    quizzesAttempted: progress.quizHistory.length,
    avgQuizScore:
      progress.quizHistory.length > 0
        ? Math.round(
            progress.quizHistory.reduce((s, q) => s + q.percentage, 0) /
              progress.quizHistory.length
          )
        : 0,
    courseBreakdown: progress.enrolledCourses,
    quizHistory: progress.quizHistory,
    subjectPerformance: progress.subjectPerformance,
    weeklyData: progress.weeklyData,
  };

  res.json({ success: true, data: report });
});

module.exports = { getProgress, updateProgress, getProgressReport };
