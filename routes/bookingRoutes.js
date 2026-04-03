// ============================================================
//  SAFFRON FEAST — BOOKING ROUTES
//  routes/bookingRoutes.js
// ============================================================

const express = require('express');
const router  = express.Router();

const {
  createBooking, getMyBookings, getBookingById,
  trackBooking, updateBookingStatus, getAllBookings,
} = require('../controllers/bookingController');

const { protect, adminOnly, optionalAuth } = require('../middleware/authMiddleware');

// Public
router.get('/track/:ref', trackBooking);

// Authenticated
router.post('/',       optionalAuth, createBooking);
router.get('/my',      protect, getMyBookings);
router.get('/:id',     protect, getBookingById);

// Admin only
router.get('/',              protect, adminOnly, getAllBookings);
router.patch('/:id/status',  protect, adminOnly, updateBookingStatus);

module.exports = router;