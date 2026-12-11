const asyncHandler = require('../middleware/asyncHandler');
const BookingService = require('../services/BookingService');

const bookTickets = asyncHandler(async (req, res) => {
  const tickets = req.body ? req.body.tickets : undefined;
  const booking = await BookingService.bookTickets(req.user._id, req.params.id, tickets);
  res.status(201).json(booking);
});

const listMyBookings = asyncHandler(async (req, res) => {
  res.json(await BookingService.listMyBookings(req.user._id));
});

const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await BookingService.cancelBooking(req.user._id, req.params.id);
  res.json(booking);
});

module.exports = { bookTickets, cancelBooking, listMyBookings };
