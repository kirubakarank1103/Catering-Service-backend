// ============================================================
//  SAFFRON FEAST — BOOKING MODEL
//  models/Booking.js
// ============================================================

const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  refNumber: {
    type: String,
    unique: true,
    default: () => `SF-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
  },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

  // Customer details
  name:  { type: String, required: true, trim: true },
  email: { type: String, required: true, lowercase: true },
  phone: { type: String, required: true },

  // Event details
  eventType: {
    type: String,
    required: true,
    enum: ['Wedding', 'Birthday', 'Corporate', 'Engagement', 'House Party', 'Festival', 'Other'],
  },
  eventDate:    { type: Date, required: true },
  guestCount:   { type: Number, required: true, min: 1 },
  venue:        { type: String, trim: true },
  mealPref:     { type: String, enum: ['Vegetarian', 'Non-Vegetarian', 'Mixed', 'Jain'], default: 'Mixed' },
  specialNotes: { type: String, maxlength: 1000 },

  // Cart / selected dishes
  items: [{
    dishId:   Number,
    dishName: String,
    price:    Number,
    qty:      Number,
  }],

  // Status & pricing
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'preparing', 'on_the_way', 'delivered', 'cancelled'],
    default: 'pending',
  },
  totalAmount:  { type: Number, default: 0 },
  depositPaid:  { type: Number, default: 0 },
  paymentStatus: { type: String, enum: ['unpaid', 'partial', 'paid'], default: 'unpaid' },

  // Admin
  assignedChef: { type: String, default: '' },
  notes:        { type: String, default: '' },

}, { timestamps: true });

// Index for fast queries
bookingSchema.index({ email: 1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ eventDate: 1 });
bookingSchema.index({ refNumber: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
