// =====================================================
//  Education Wala — Main Server
//  Express + MongoDB Atlas + Socket.io
// =====================================================

const express = require('express');
const http = require('http');
const path = require('path');
const cors = require('cors');
const dotenv = require('dotenv');
const { Server } = require('socket.io');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

// Load environment variables
dotenv.config();

// Connect to MongoDB Atlas
connectDB();

// Initialize Express
const app = express();
const server = http.createServer(app);

// Initialize Socket.io (infrastructure only for now)
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

// Make io accessible in routes via req.io
app.set('io', io);

// =====================================================
//  MIDDLEWARE
// =====================================================

// Parse JSON & URL-encoded bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Enable CORS for frontend
app.use(cors());

// Serve frontend static files
// In production the frontend/ folder sits one level up
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// =====================================================
//  API ROUTES
// =====================================================

// Health-check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Education Wala API is running 🚀',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth',         require('./routes/authRoutes'));
app.use('/api/courses',      require('./routes/courseRoutes'));
app.use('/api/faculty',      require('./routes/facultyRoutes'));
app.use('/api/quiz',         require('./routes/quizRoutes'));
app.use('/api/progress',     require('./routes/progressRoutes'));
app.use('/api/pyq',          require('./routes/pyqRoutes'));
app.use('/api/syllabus',     require('./routes/syllabusRoutes'));
app.use('/api/subscription', require('./routes/subscriptionRoutes'));

// =====================================================
//  SOCKET.IO — Infrastructure (stub)
// =====================================================

io.on('connection', (socket) => {
  console.log(`🔌 Socket connected: ${socket.id}`);

  // Join a quiz room (for leaderboard)
  socket.on('join-quiz', (quizId) => {
    socket.join(`quiz-${quizId}`);
    console.log(`📝 ${socket.id} joined quiz room: quiz-${quizId}`);
  });

  // Join a course room (for live class notifications)
  socket.on('join-course', (courseId) => {
    socket.join(`course-${courseId}`);
    console.log(`📚 ${socket.id} joined course room: course-${courseId}`);
  });

  socket.on('disconnect', () => {
    console.log(`❌ Socket disconnected: ${socket.id}`);
  });
});

// =====================================================
//  CATCH-ALL: Serve frontend for non-API routes
// =====================================================

app.get('*', (req, res) => {
  // If the request is not for /api/*, serve index.html
  if (!req.path.startsWith('/api')) {
    res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
  } else {
    res.status(404).json({ message: 'API endpoint not found' });
  }
});

// =====================================================
//  ERROR HANDLING
// =====================================================
app.use(notFound);
app.use(errorHandler);

// =====================================================
//  START SERVER
// =====================================================

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log('');
  console.log('='.repeat(50));
  console.log(`🎓 Education Wala Server`);
  console.log(`📡 Port:        ${PORT}`);
  console.log(`🌐 Frontend:    http://localhost:${PORT}`);
  console.log(`🔗 API:         http://localhost:${PORT}/api`);
  console.log(`💚 Health:      http://localhost:${PORT}/api/health`);
  console.log(`🔌 Socket.io:   Ready`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
  console.log('='.repeat(50));
  console.log('');
});
