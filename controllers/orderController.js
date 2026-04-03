// ============================================================
//  SAFFRON FEAST — ORDER CONTROLLER
//  controllers/orderController.js
// ============================================================

const Order   = require('../models/Order');
const Booking = require('../models/Booking');

// ── GET /api/orders/track/:ref ────────────────────────────
const trackOrder = async (req, res) => {
  try {
    const booking = await Booking.findOne({ refNumber: req.params.ref }).select('eventType eventDate status name');
    if (!booking) return res.status(404).json({ success: false, message: 'Order not found.' });

    const order = await Order.findOne({ booking: booking._id });

    res.json({
      success: true,
      refNumber:  req.params.ref,
      event:      booking.eventType,
      clientName: booking.name,
      eventDate:  booking.eventDate,
      status:     booking.status,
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

// ── PATCH /api/orders/:id/step — Admin: advance step ─────
const advanceStep = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

    const nextStep = order.currentStep + 1;
    if (nextStep >= order.trackingSteps.length) {
      return res.status(400).json({ success: false, message: 'Order already at final step.' });
    }

    order.trackingSteps[order.currentStep].status      = 'done';
    order.trackingSteps[order.currentStep].completedAt = new Date();
    order.trackingSteps[nextStep].status               = 'active';
    order.currentStep                                  = nextStep;

    await order.save();
    res.json({ success: true, message: 'Step advanced.', order });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { trackOrder, advanceStep };