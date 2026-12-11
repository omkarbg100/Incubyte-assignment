const Event = require('../models/Event');
const AppError = require('../utils/AppError');
const {
  hasValue,
  requireDateTime,
  requireInteger,
  requireNonEmptyString,
  requireNonNegativeNumber,
  requirePositiveInteger,
  validationError,
} = require('../utils/validation');

function formatEvent(event) {
  const value = typeof event.toObject === 'function' ? event.toObject() : event;
  return {
    id: (value._id || value.id).toString(),
    eventCode: value.eventCode,
    name: value.name,
    venue: value.venue,
    category: value.category,
    dateTime: new Date(value.dateTime).toISOString(),
    ticketPrice: value.ticketPrice,
    seatsAvailable: value.seatsAvailable,
    createdAt: value.createdAt ? new Date(value.createdAt).toISOString() : undefined,
    updatedAt: value.updatedAt ? new Date(value.updatedAt).toISOString() : undefined,
  };
}

function assertValidEventId(eventId) {
  if (typeof eventId !== 'string' || !/^[a-fA-F0-9]{24}$/.test(eventId)) {
    throw new AppError(400, 'Event ID must be a valid identifier.', 'INVALID_EVENT_ID');
  }
}

function eventCodeConflict(eventCode) {
  return new AppError(409, `Event code '${eventCode}' already exists.`, 'EVENT_CODE_ALREADY_EXISTS');
}

/** Reject duplicate event codes, excluding the event currently being updated. */
async function assertEventCodeAvailable(eventCode, excludedEventId = null) {
  const query = { eventCode };
  if (excludedEventId) query._id = { $ne: excludedEventId };
  const existingEvent = await Event.findOne(query).select('_id');
  if (existingEvent) throw eventCodeConflict(eventCode);
}

function validateEventCreate(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw validationError('Event details must be provided.');
  }

  return {
    eventCode: requireNonEmptyString(input.eventCode, 'eventCode'),
    name: requireNonEmptyString(input.name, 'name'),
    venue: requireNonEmptyString(input.venue, 'venue'),
    category: requireNonEmptyString(input.category, 'category'),
    dateTime: requireDateTime(input.dateTime, 'dateTime'),
    ticketPrice: requireNonNegativeNumber(input.ticketPrice, 'ticketPrice'),
    seatsAvailable: requireInteger(input.seatsAvailable, 'seatsAvailable', 0),
  };
}

function validateEventUpdate(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw validationError('Event updates must be provided.');
  }

  const updates = {};
  if (Object.prototype.hasOwnProperty.call(input, 'eventCode')) updates.eventCode = requireNonEmptyString(input.eventCode, 'eventCode');
  if (Object.prototype.hasOwnProperty.call(input, 'name')) updates.name = requireNonEmptyString(input.name, 'name');
  if (Object.prototype.hasOwnProperty.call(input, 'venue')) updates.venue = requireNonEmptyString(input.venue, 'venue');
  if (Object.prototype.hasOwnProperty.call(input, 'category')) updates.category = requireNonEmptyString(input.category, 'category');
  if (Object.prototype.hasOwnProperty.call(input, 'dateTime')) updates.dateTime = requireDateTime(input.dateTime, 'dateTime');
  if (Object.prototype.hasOwnProperty.call(input, 'ticketPrice')) updates.ticketPrice = requireNonNegativeNumber(input.ticketPrice, 'ticketPrice');
  if (Object.prototype.hasOwnProperty.call(input, 'seatsAvailable')) updates.seatsAvailable = requireInteger(input.seatsAvailable, 'seatsAvailable', 0);
  return updates;
}

async function createEvent(input) {
  const eventData = validateEventCreate(input);
  await assertEventCodeAvailable(eventData.eventCode);

  try {
    const event = await Event.create(eventData);
    return formatEvent(event);
  } catch (error) {
    if (error && error.code === 11000) throw eventCodeConflict(eventData.eventCode);
    throw error;
  }
}

async function listUpcomingEvents() {
  const events = await Event.find({ dateTime: { $gt: new Date() } }).sort({ dateTime: 1, eventCode: 1 });
  return events.map(formatEvent);
}

function escapeRegularExpression(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function readFirst(query, names) {
  for (const name of names) {
    if (hasValue(query[name])) return query[name];
  }
  return undefined;
}

function parseSearchNumber(value, fieldName, minimum = 0) {
  if (value === undefined) return undefined;
  if (typeof value === 'boolean') throw validationError(`${fieldName} must be a number.`);
  const number = Number(value);
  if (!Number.isFinite(number) || number < minimum) throw validationError(`${fieldName} must be a number of at least ${minimum}.`);
  return number;
}

function parseSearchDate(value, fieldName) {
  if (value === undefined) return undefined;
  const rawValue = String(value).trim();
  const date = new Date(rawValue);
  if (Number.isNaN(date.getTime())) throw validationError(`${fieldName} must be a valid date and time.`);
  if (fieldName === 'dateTo' && /^\d{4}-\d{2}-\d{2}$/.test(rawValue)) date.setUTCHours(23, 59, 59, 999);
  return date;
}

async function searchEvents(query = {}) {
  const filter = { dateTime: { $gt: new Date() } };

  const name = readFirst(query, ['name']);
  if (name !== undefined) filter.name = { $regex: escapeRegularExpression(String(name).trim()), $options: 'i' };

  const venue = readFirst(query, ['venue']);
  if (venue !== undefined) filter.venue = { $regex: escapeRegularExpression(String(venue).trim()), $options: 'i' };

  const category = readFirst(query, ['category']);
  if (category !== undefined) filter.category = { $regex: escapeRegularExpression(String(category).trim()), $options: 'i' };

  const dateFrom = parseSearchDate(readFirst(query, ['dateFrom', 'startDate', 'dateStart', 'fromDate']), 'dateFrom');
  const dateTo = parseSearchDate(readFirst(query, ['dateTo', 'endDate', 'dateEnd', 'toDate']), 'dateTo');
  if (dateFrom && dateTo && dateFrom > dateTo) throw validationError('dateFrom must not be after dateTo.');
  if (dateFrom) filter.dateTime.$gte = dateFrom;
  if (dateTo) filter.dateTime.$lte = dateTo;

  const priceMin = parseSearchNumber(readFirst(query, ['priceMin', 'minPrice', 'priceFrom']), 'priceMin');
  const priceMax = parseSearchNumber(readFirst(query, ['priceMax', 'maxPrice', 'priceTo']), 'priceMax');
  if (priceMin !== undefined && priceMax !== undefined && priceMin > priceMax) throw validationError('priceMin must not be greater than priceMax.');
  if (priceMin !== undefined || priceMax !== undefined) {
    filter.ticketPrice = {};
    if (priceMin !== undefined) filter.ticketPrice.$gte = priceMin;
    if (priceMax !== undefined) filter.ticketPrice.$lte = priceMax;
  }

  const events = await Event.find(filter).sort({ dateTime: 1, eventCode: 1 });
  return events.map(formatEvent);
}

async function findEventOrThrow(eventId) {
  assertValidEventId(eventId);
  const event = await Event.findById(eventId);
  if (!event) throw new AppError(404, 'Event not found.', 'EVENT_NOT_FOUND');
  return event;
}

async function updateEvent(eventId, input) {
  assertValidEventId(eventId);
  const event = await Event.findById(eventId);
  if (!event) throw new AppError(404, 'Event not found.', 'EVENT_NOT_FOUND');

  const updates = validateEventUpdate(input);
  if (updates.eventCode !== undefined) {
    updates.eventCode = updates.eventCode.trim();
    await assertEventCodeAvailable(updates.eventCode, event._id);
  }

  try {
    Object.assign(event, updates);
    await event.save();
    return formatEvent(event);
  } catch (error) {
    if (error && error.code === 11000) throw eventCodeConflict(updates.eventCode || event.eventCode);
    throw error;
  }
}

async function deleteEvent(eventId) {
  assertValidEventId(eventId);
  const event = await Event.findByIdAndDelete(eventId);
  if (!event) throw new AppError(404, 'Event not found.', 'EVENT_NOT_FOUND');
  return { id: event._id.toString(), message: 'Event deleted.' };
}

async function addSeats(eventId, seats) {
  assertValidEventId(eventId);
  const seatCount = requirePositiveInteger(seats, 'seats');

  const event = await Event.findOneAndUpdate(
    { _id: eventId },
    { $inc: { seatsAvailable: seatCount } },
    { new: true, runValidators: true },
  );
  if (!event) throw new AppError(404, 'Event not found.', 'EVENT_NOT_FOUND');
  return formatEvent(event);
}

module.exports = {
  addSeats,
  createEvent,
  deleteEvent,
  findEventOrThrow,
  formatEvent,
  listUpcomingEvents,
  searchEvents,
  updateEvent,
  validateEventCreate,
  validateEventUpdate,
};
