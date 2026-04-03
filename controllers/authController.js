// ============================================================
//  SAFFRON FEAST — AUTH CONTROLLER
//  controllers/authController.js
// ============================================================

const jwt       = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User      = require('../models/User');
const { sendWelcomeEmail } = require('../utils/emailService');

// ── Generate JWT ─────────────────────────────────────────
const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, {
  expiresIn: process.env.JWT_EXPIRE || '7d',
});

// ── Validation rules ──────────────────────────────────────
const signupValidation = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 80 }),
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];

const signinValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password is required'),
];

// ── POST /api/auth/signup ─────────────────────────────────
const signup = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const { name, email, password } = req.body;

  try {
    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(409).json({ success: false, message: 'Email already registered. Please sign in.' });
    }

    const user = await User.create({ name, email, password });
    const token = generateToken(user._id);

    // Send welcome email (non-blocking)
    sendWelcomeEmail(user).catch(console.error);

    res.status(201).json({
      success: true,
      message: 'Account created successfully!',
      token,
      user: {
        id:       user._id,
        name:     user.name,
        email:    user.email,
        initials: user.initials,
        role:     user.role,
      },
    });
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
};

// ── POST /api/auth/signin ─────────────────────────────────
const signin = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email }).select('+password');
    if (!user || !user.password) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = generateToken(user._id);

    res.json({
      success: true,
      message: 'Welcome back!',
      token,
      user: {
        id:       user._id,
        name:     user.name,
        email:    user.email,
        initials: user.initials,
        role:     user.role,
      },
    });
  } catch (err) {
    console.error('Signin error:', err);
    res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
};

// ── GET /api/auth/me ──────────────────────────────────────
const getMe = async (req, res) => {
  res.json({
    success: true,
    user: {
      id:       req.user._id,
      name:     req.user.name,
      email:    req.user.email,
      phone:    req.user.phone,
      initials: req.user.initials,
      role:     req.user.role,
      createdAt: req.user.createdAt,
    },
  });
};

// ── GET /api/auth/google — Google OAuth ───────────────────
// Handled by Passport.js in routes/authRoutes.js
// After OAuth callback, generate JWT and redirect to frontend

const googleCallback = async (req, res) => {
  try {
    const token = generateToken(req.user._id);
    const clientURL = process.env.CLIENT_URL || 'http://localhost:3000';
    // Redirect to frontend with token in query (use localStorage on frontend)
    res.redirect(`${clientURL}/?token=${token}`);
  } catch (err) {
    res.redirect(`${process.env.CLIENT_URL}/?error=oauth_failed`);
  }
};

module.exports = {
  signup, signin, getMe, googleCallback,
  signupValidation, signinValidation,
};
