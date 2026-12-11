const express = require('express');

const BookingController = require('../Controllers/BookingController');
const authenticate = require('../middleware/authenticate');

const router = express.Router();

router.use(authenticate);

router.get('/me', BookingController.listMyBookings);
router.post('/:id/cancel', BookingController.cancelBooking);

module.exports = router;
