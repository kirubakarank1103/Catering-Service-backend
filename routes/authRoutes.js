// ============================================================
//  SAFFRON FEAST — AUTH ROUTES
//  routes/authRoutes.js
// ============================================================

const express  = require('express');
const passport = require('passport');
const router   = express.Router();

const {
  signup, signin, getMe,
  googleCallback,
  signupValidation, signinValidation,
} = require('../controllers/authController');

const { protect } = require('../middleware/authMiddleware');

// Email/Password
router.post('/signup', signupValidation, signup);
router.post('/signin', signinValidation, signin);
router.get('/me', protect, getMe);

// Google OAuth
router.get('/google',
  passport.authenticate('google', { scope: ['profile', 'email'], session: false })
);
router.get('/google/callback',
  passport.authenticate('google', { failureRedirect: '/login', session: false }),
  googleCallback
);

module.exports = router;