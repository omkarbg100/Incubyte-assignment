const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
    tickets: { type: Number, required: true, min: 1, validate: { validator: Number.isInteger, message: 'Tickets must be a whole number.' } },
    totalPrice: { type: Number, required: true, min: 0 },
    bookedAt: { type: Date, required: true, default: Date.now, index: true },
    status: { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed', required: true, index: true },
    cancelledAt: { type: Date },
  },
  { timestamps: true },
);

module.exports = mongoose.model('Booking', bookingSchema);
