const express = require('express');

const BookingController = require('../Controllers/BookingController');
const EventController = require('../Controllers/EventController');
const authenticate = require('../middleware/authenticate');
const requireAdmin = require('../middleware/requireAdmin');

const router = express.Router();

router.use(authenticate);

router.get('/', EventController.listEvents);
router.get('/search', EventController.searchEvents);
router.get('/:id', EventController.getEvent);

router.post('/', requireAdmin, EventController.createEvent);
router.put('/:id', requireAdmin, EventController.updateEvent);
router.delete('/:id', requireAdmin, EventController.deleteEvent);
router.post('/:id/add-seats', requireAdmin, EventController.addSeats);
router.post('/:id/book', BookingController.bookTickets);

module.exports = router;
