const jwt = require('jsonwebtoken');
const asyncHandler = require('express-async-handler');
const User = require('../models/User');

// ─── Protect Route ─────────────────────────────────────────────────────────
// Verifies JWT from Authorization header and attaches req.user
const protect = asyncHandler(async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    try {
      // Extract token
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Attach user to request (without password)
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        res.status(401);
        throw new Error('User not found. Token is invalid.');
      }

      if (!req.user.isActive) {
        res.status(401);
        throw new Error('Account is deactivated. Contact support.');
      }

      next();
    } catch (error) {
      res.status(401);
      throw new Error('Not authorized. Token failed or expired.');
    }
  }

  if (!token) {
    res.status(401);
    throw new Error('Not authorized. No token provided.');
  }
});

// ─── Role-Based Authorization ───────────────────────────────────────────────
// Usage: authorize('admin', 'teacher')
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      res.status(403);
      throw new Error(
        `Role '${req.user.role}' is not authorized to access this route.`
      );
    }
    next();
  };
};

// ─── Optional Auth ──────────────────────────────────────────────────────────
// Attaches req.user if token present, but does NOT block unauthenticated users
const optionalAuth = asyncHandler(async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
    } catch {
      req.user = null;
    }
  }

  next();
});

module.exports = { protect, authorize, optionalAuth };
