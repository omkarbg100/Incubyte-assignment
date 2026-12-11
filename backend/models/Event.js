const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    eventCode: { type: String, required: true, trim: true, unique: true, maxlength: 120 },
    name: { type: String, required: true, trim: true, maxlength: 180 },
    venue: { type: String, required: true, trim: true, maxlength: 180 },
    category: { type: String, required: true, trim: true, maxlength: 80 },
    dateTime: { type: Date, required: true, index: true },
    ticketPrice: { type: Number, required: true, min: 0 },
    seatsAvailable: { type: Number, required: true, min: 0, validate: { validator: Number.isInteger, message: 'Seats available must be a whole number.' } },
  },
  { timestamps: true },
);

module.exports = mongoose.model('Event', eventSchema);
