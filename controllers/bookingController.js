// ============================================================
//  SAFFRON FEAST — BOOKING CONTROLLER
//  controllers/bookingController.js
// ============================================================

const Booking = require('../models/Booking');
const Order   = require('../models/Order');
const { sendBookingConfirmationEmail } = require('../utils/emailService');

// Default tracking steps
const DEFAULT_STEPS = [
  { label: 'Confirmed',  status: 'pending' },
  { label: 'Preparing',  status: 'pending' },
  { label: 'On the Way', status: 'pending' },
  { label: 'Setting Up', status: 'pending' },
  { label: 'Delivered',  status: 'pending' },
];

// ── POST /api/bookings — Create new booking ───────────────
const createBooking = async (req, res) => {
  try {
    const {
      name, email, phone, eventType, eventDate,
      guestCount, venue, mealPref, specialNotes, items
    } = req.body;

    // Basic validation
    if (!name || !email || !phone || !eventType || !eventDate || !guestCount) {
      return res.status(400).json({ success: false, message: 'Please fill in all required fields.' });
    }

    // Parse date and verify it's in the future
    const date = new Date(eventDate);
    if (date < new Date()) {
      return res.status(400).json({ success: false, message: 'Event date must be in the future.' });
    }

    // Calculate total from items
    const totalAmount = (items || []).reduce((sum, i) => sum + (i.price * i.qty), 0);

    // Create booking
    const booking = await Booking.create({
      name, email, phone, eventType,
      eventDate: date,
      guestCount: parseInt(guestCount),
      venue, mealPref, specialNotes,
      items: items || [],
      totalAmount,
      user: req.user?._id,
    });

    // Create tracking order
    await Order.create({
      booking: booking._id,
      user: req.user?._id,
      trackingSteps: DEFAULT_STEPS,
    });

    // Send confirmation email (non-blocking)
    sendBookingConfirmationEmail(booking).catch(console.error);

    res.status(201).json({
      success: true,
      message: 'Booking received! We\'ll contact you within 2 hours.',
      booking: {
        id:        booking._id,
        refNumber: booking.refNumber,
        status:    booking.status,
        eventType: booking.eventType,
        eventDate: booking.eventDate,
      },
    });

  } catch (err) {
    console.error('Create booking error:', err);
    res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
};

// ── GET /api/bookings — Get user's bookings ───────────────
const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .select('-items -specialNotes');

    res.json({ success: true, count: bookings.length, bookings });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ── GET /api/bookings/:id — Get single booking ────────────
const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    // Only allow owner or admin
    if (booking.user?.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    res.json({ success: true, booking });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ── GET /api/bookings/track/:ref — Track by ref number ───
const trackBooking = async (req, res) => {
  try {
    const booking = await Booking.findOne({ refNumber: req.params.ref });
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    const order = await Order.findOne({ booking: booking._id });

    res.json({
      success: true,
      booking: {
        refNumber:  booking.refNumber,
        status:     booking.status,
        eventType:  booking.eventType,
        eventDate:  booking.eventDate,
        guestCount: booking.guestCount,
      },
      tracking: order ? {
        steps:       order.trackingSteps,
        currentStep: order.currentStep,
        eta:         order.estimatedETA,
        driver:      order.driverName,
        distance:    order.distance,
      } : null,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ── PATCH /api/bookings/:id/status — Admin: update status ─
const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending','confirmed','preparing','on_the_way','delivered','cancelled'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status.' });
    }

    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found.' });

    // Sync order tracking step
    const stepMap = { confirmed:0, preparing:1, on_the_way:2, setting_up:3, delivered:4 };
    const stepIdx = stepMap[status];
    if (stepIdx !== undefined) {
      const order = await Order.findOne({ booking: booking._id });
      if (order) {
        order.trackingSteps = order.trackingSteps.map((s, i) => ({
          ...s,
          status: i < stepIdx ? 'done' : i === stepIdx ? 'active' : 'pending',
          completedAt: i < stepIdx ? new Date() : undefined,
        }));
        order.currentStep = stepIdx;
        await order.save();
      }
    }

    res.json({ success: true, message: 'Status updated.', booking });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ── GET /api/bookings/all — Admin: all bookings ───────────
const getAllBookings = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = status ? { status } : {};

    const [bookings, total] = await Promise.all([
      Booking.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(parseInt(limit))
        .populate('user', 'name email'),
      Booking.countDocuments(filter),
    ]);

    res.json({ success: true, total, page: parseInt(page), bookings });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = {
  createBooking, getMyBookings, getBookingById,
  trackBooking, updateBookingStatus, getAllBookings,
};
