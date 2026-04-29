const asyncHandler = require('express-async-handler');
const Quiz = require('../models/Quiz');
const Progress = require('../models/Progress');

// @desc    Get quiz questions for a course (options only, no correct answers)
// @route   GET /api/quiz/:courseId
// @access  Private
const getQuizByCourse = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findOne({
    courseId: req.params.courseId,
    isActive: true,
  }).select('-questions.correctAnswer -questions.explanation');

  if (!quiz) {
    res.status(404);
    throw new Error('No quiz found for this course.');
  }
  res.json({ success: true, data: quiz });
});

// @desc    Submit quiz answers & get score + explanations
// @route   POST /api/quiz/submit
// @access  Private
const submitQuiz = asyncHandler(async (req, res) => {
  const { quizId, answers, timeTaken } = req.body;
  // answers: [{ questionIndex: 0, selected: 2 }, ...]

  const quiz = await Quiz.findById(quizId);
  if (!quiz) {
    res.status(404);
    throw new Error('Quiz not found.');
  }

  let score = 0;
  const results = quiz.questions.map((q, i) => {
    const ans = answers.find((a) => a.questionIndex === i);
    const selected = ans ? ans.selected : -1;
    const correct = selected === q.correctAnswer;

    if (correct) {
      score += q.marks;
    } else if (selected !== -1) {
      score -= q.negativeMarks; // negative marking
    }

    return {
      questionIndex: i,
      question: q.question,
      selected,
      correctAnswer: q.correctAnswer,
      isCorrect: correct,
      explanation: q.explanation,
      marks: correct ? q.marks : selected !== -1 ? -q.negativeMarks : 0,
    };
  });

  score = Math.max(0, score); // floor at 0
  const percentage = Math.round((score / quiz.totalMarks) * 100);
  const passed = score >= quiz.passingMarks;

  // Save result to Progress
  const progressDoc = await Progress.findOneAndUpdate(
    { userId: req.user._id },
    {
      $push: {
        quizHistory: {
          quizId,
          score,
          totalMarks: quiz.totalMarks,
          percentage,
          timeTaken: timeTaken || 0,
        },
      },
    },
    { upsert: true, new: true }
  );

  // Emit leaderboard update via Socket.io
  const io = req.app.get('io');
  if (io) {
    io.to(`quiz-${quizId}`).emit('leaderboard-update', {
      userId: req.user._id,
      name: req.user.name,
      score,
      percentage,
      timeTaken,
    });
  }

  res.json({
    success: true,
    data: {
      score,
      totalMarks: quiz.totalMarks,
      percentage,
      passed,
      passingMarks: quiz.passingMarks,
      timeTaken,
      results,
    },
  });
});

// @desc    Get quiz history for a user
// @route   GET /api/quiz/results/:userId
// @access  Private
const getQuizResults = asyncHandler(async (req, res) => {
  const progress = await Progress.findOne({ userId: req.params.userId })
    .populate('quizHistory.quizId', 'title examType subject');

  if (!progress) {
    return res.json({ success: true, data: [] });
  }
  res.json({ success: true, data: progress.quizHistory });
});

module.exports = { getQuizByCourse, submitQuiz, getQuizResults };
