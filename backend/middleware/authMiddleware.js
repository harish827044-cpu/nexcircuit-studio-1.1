const jwt = require('jsonwebtoken');
const User = require('../models/User');

// ─────────────────────────────────────────────────────────────
// PROTECT MIDDLEWARE — Login ஆனவங்களுக்கு மட்டும் access
// ─────────────────────────────────────────────────────────────
const protect = async (req, res, next) => {
  try {
    let token = null;

    // 1. Cookie-ல் token இருக்கா பாரு
    if (req.cookies && req.cookies.nexcircuit_token) {
      token = req.cookies.nexcircuit_token;
    }

    // 2. Authorization header-ல் இருக்கா பாரு (Bearer token)
    if (
      !token &&
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer ')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    // Token இல்லன்னா reject
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. Please login to continue.'
      });
    }

    // Token verify பண்ணு
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // User DB-ல் இருக்காங்களா பாரு
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found. Please login again.'
      });
    }

    // Account active-ஆ இருக்கா பாரு
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated. Contact support.'
      });
    }

    // req.user-ல் set பண்ணு — next middleware-ல் use ஆகும்
    req.user = user;
    next();

  } catch (error) {
    // Token expired or invalid
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token. Please login again.'
      });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Session expired. Please login again.'
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Authentication error.'
    });
  }
};

// ─────────────────────────────────────────────────────────────
// ADMIN MIDDLEWARE — Admin மட்டும் access பண்ணலாம்
// ─────────────────────────────────────────────────────────────
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  return res.status(403).json({
    success: false,
    message: 'Access denied. Admin only.'
  });
};

// ─────────────────────────────────────────────────────────────
// OPTIONAL AUTH — Login ஆனவங்களுக்கு user set பண்ணும்
// Login ஆகலன்னாலும் route work ஆகும்
// ─────────────────────────────────────────────────────────────
const optionalAuth = async (req, res, next) => {
  try {
    let token = null;

    if (req.cookies && req.cookies.nexcircuit_token) {
      token = req.cookies.nexcircuit_token;
    }

    if (
      !token &&
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer ')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      if (user && user.isActive) {
        req.user = user;
      }
    }

    next();
  } catch (error) {
    // Error வந்தாலும் continue பண்ணு
    next();
  }
};

module.exports = { protect, adminOnly, optionalAuth };