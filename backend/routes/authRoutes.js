const express = require('express');
const router = express.Router();

const {
  register,
  login,
  logout,
  getMe,
  forgotPassword,
  resetPassword,
  updatePassword
} = require('../controllers/authController');

const { protect } = require('../middleware/authMiddleware');

// ─── PUBLIC ROUTES ────────────────────────────────────────────
router.post('/register',         register);
router.post('/login',            login);
router.post('/forgot-password',  forgotPassword);
router.put('/reset-password/:token', resetPassword);

// ─── PRIVATE ROUTES (Login வேணும்) ───────────────────────────
router.post('/logout',           protect, logout);
router.get('/me',                protect, getMe);
router.put('/update-password',   protect, updatePassword);

module.exports = router;