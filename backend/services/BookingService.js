const Booking = require('../models/Booking');
const Event = require('../models/Event');
const { formatEvent } = require('./EventService');
const AppError = require('../utils/AppError');

const OBJECT_ID_PATTERN = /^[a-fA-F0-9]{24}$/;

function assertValidObjectId(value, resourceName) {
  if (typeof value !== 'string' || !OBJECT_ID_PATTERN.test(value)) {
    throw new AppError(400, `${resourceName} ID must be a valid identifier.`, 'INVALID_ID');
  }
}

function idOf(value) {
  if (!value) return value;
  if (typeof value === 'string') return value;
  if (typeof value.toHexString === 'function') return value.toHexString();
  if (value._id && value._id !== value) return idOf(value._id);
  if (typeof value.id === 'string') return value.id;
  return value.toString();
}

function formatBooking(booking) {
  const value = typeof booking.toObject === 'function' ? booking.toObject({ virtuals: true }) : booking;
  const event = value.event && typeof value.event === 'object' && value.event.dateTime
    ? formatEvent(value.event)
    : idOf(value.event);

  return {
    id: idOf(value._id || value.id),
    user: idOf(value.user),
    event,
    tickets: value.tickets,
    totalPrice: value.totalPrice,
    bookedAt: value.bookedAt ? new Date(value.bookedAt).toISOString() : undefined,
    status: value.status,
    cancelledAt: value.cancelledAt ? new Date(value.cancelledAt).toISOString() : undefined,
  };
}

/**
 * Enforce a whole-number request of at least one ticket within currently available seats.
 * Validation happens before any seat mutation; callers also recheck availability atomically.
 */
function validateTicketCount(tickets, seatsAvailable = Number.MAX_SAFE_INTEGER) {
  if (typeof tickets !== 'number' || !Number.isFinite(tickets) || !Number.isInteger(tickets) || tickets < 1) {
    throw new AppError(400, 'tickets must be a whole number of at least 1.', 'INVALID_TICKET_COUNT');
  }
  if (tickets > seatsAvailable) {
    throw new AppError(
      400,
      `tickets must not exceed seats available. Seats available: ${seatsAvailable}. Requested: ${tickets}.`,
      'INSUFFICIENT_SEATS',
    );
  }
  return tickets;
}

async function bookingReservationFailure(eventId, tickets) {
  const currentEvent = await Event.findById(eventId);
  if (!currentEvent) throw new AppError(404, 'Event not found.', 'EVENT_NOT_FOUND');
  if (currentEvent.dateTime.getTime() <= Date.now()) {
    throw new AppError(400, 'Cannot book an event that has already started or passed.', 'EVENT_ALREADY_STARTED');
  }
  validateTicketCount(tickets, currentEvent.seatsAvailable);
  throw new AppError(409, 'Could not reserve tickets. Please try again.', 'RESERVATION_CONFLICT');
}

/**
 * Reserve tickets and create a booking. The conditional atomic increment protects
 * against overselling when two users compete for the same remaining seats.
 */
async function bookTickets(userId, eventId, tickets) {
  assertValidObjectId(eventId, 'Event');
  validateTicketCount(tickets);

  const event = await Event.findById(eventId);
  if (!event) throw new AppError(404, 'Event not found.', 'EVENT_NOT_FOUND');
  if (event.dateTime.getTime() <= Date.now()) {
    throw new AppError(400, 'Cannot book an event that has already started or passed.', 'EVENT_ALREADY_STARTED');
  }
  validateTicketCount(tickets, event.seatsAvailable);

  const reservedEvent = await Event.findOneAndUpdate(
    { _id: event._id, seatsAvailable: { $gte: tickets }, dateTime: { $gt: new Date() } },
    { $inc: { seatsAvailable: -tickets } },
    { new: true },
  );

  if (!reservedEvent) return bookingReservationFailure(event._id, tickets);

  const totalPrice = reservedEvent.ticketPrice * tickets;
  try {
    const booking = await Booking.create({
      user: userId,
      event: event._id,
      tickets,
      totalPrice,
      bookedAt: new Date(),
      status: 'confirmed',
    });
    return formatBooking(booking);
  } catch (error) {
    await Event.updateOne({ _id: event._id }, { $inc: { seatsAvailable: tickets } });
    throw error;
  }
}

async function listMyBookings(userId) {
  const bookings = await Booking.find({ user: userId }).sort({ bookedAt: -1 }).populate('event');
  return bookings.map(formatBooking);
}

/**
 * Cancel an owned confirmed booking before event start. The atomic
 * confirmed→cancelled claim ensures available seats are returned at most once.
 */
async function cancelBooking(userId, bookingId) {
  assertValidObjectId(bookingId, 'Booking');

  const booking = await Booking.findById(bookingId);
  if (!booking) throw new AppError(404, 'Booking not found.', 'BOOKING_NOT_FOUND');
  if (booking.user.toString() !== userId.toString()) {
    throw new AppError(403, 'Only the user who made this booking can cancel it.', 'BOOKING_OWNER_REQUIRED');
  }
  if (booking.status === 'cancelled') {
    throw new AppError(400, 'Booking has already been cancelled.', 'BOOKING_ALREADY_CANCELLED');
  }

  const event = await Event.findById(booking.event);
  if (!event) throw new AppError(404, 'Event for this booking no longer exists.', 'EVENT_NOT_FOUND');
  if (event.dateTime.getTime() <= Date.now()) {
    throw new AppError(400, 'Cancellation is only allowed before event starts. Event has already started.', 'EVENT_ALREADY_STARTED');
  }

  const cancelledBooking = await Booking.findOneAndUpdate(
    { _id: booking._id, user: userId, status: 'confirmed' },
    { $set: { status: 'cancelled', cancelledAt: new Date() } },
    { new: true },
  );

  if (!cancelledBooking) {
    const currentBooking = await Booking.findById(booking._id);
    if (currentBooking && currentBooking.status === 'cancelled') {
      throw new AppError(400, 'Booking has already been cancelled.', 'BOOKING_ALREADY_CANCELLED');
    }
    throw new AppError(409, 'Booking could not be cancelled. Please try again.', 'CANCELLATION_CONFLICT');
  }

  try {
    await Event.updateOne({ _id: event._id }, { $inc: { seatsAvailable: booking.tickets } });
  } catch (error) {
    await Booking.updateOne(
      { _id: booking._id, status: 'cancelled' },
      { $set: { status: 'confirmed' }, $unset: { cancelledAt: '' } },
    );
    throw error;
  }

  const populatedBooking = await Booking.findById(booking._id).populate('event');
  return formatBooking(populatedBooking);
}

module.exports = { bookTickets, cancelBooking, listMyBookings, validateTicketCount };
