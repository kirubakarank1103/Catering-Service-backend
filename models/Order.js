// ============================================================
//  SAFFRON FEAST — ORDER MODEL
//  models/Order.js
// ============================================================

const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true },
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

  trackingSteps: [{
    label:       String,
    status:      { type: String, enum: ['pending', 'active', 'done'], default: 'pending' },
    completedAt: Date,
  }],

  currentStep:  { type: Number, default: 0 },
  estimatedETA: { type: Date },
  driverName:   { type: String },
  driverPhone:  { type: String },
  distance:     { type: String }, // e.g. "12 km"

}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
