const asyncHandler = require('../middleware/asyncHandler');
const EventService = require('../services/EventService');

const listEvents = asyncHandler(async (req, res) => {
  res.json(await EventService.listUpcomingEvents());
});

const searchEvents = asyncHandler(async (req, res) => {
  res.json(await EventService.searchEvents(req.query || {}));
});

const getEvent = asyncHandler(async (req, res) => {
  const event = await EventService.findEventOrThrow(req.params.id);
  res.json(EventService.formatEvent(event));
});

const createEvent = asyncHandler(async (req, res) => {
  const event = await EventService.createEvent(req.body || {});
  res.status(201).json(event);
});

const updateEvent = asyncHandler(async (req, res) => {
  const event = await EventService.updateEvent(req.params.id, req.body || {});
  res.json(event);
});

const deleteEvent = asyncHandler(async (req, res) => {
  res.json(await EventService.deleteEvent(req.params.id));
});

const addSeats = asyncHandler(async (req, res) => {
  const seats = req.body ? req.body.seats : undefined;
  const event = await EventService.addSeats(req.params.id, seats);
  res.json(event);
});

module.exports = { addSeats, createEvent, deleteEvent, getEvent, listEvents, searchEvents, updateEvent };
