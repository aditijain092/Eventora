const express = require('express');
const router = express.Router();
const { protect, admin } = require('../Middlewares/auth');
const { createBooking, getMyBooking, getAllBookings, cancelBooking, sendBookingOTP, confirmBooking } = require('../Controllers/BookingController');

//User Routes
router.post('/', protect, createBooking);
router.get('/my', protect, getMyBooking);
router.get('/all', protect, admin, getAllBookings);
router.delete('/:id', protect, cancelBooking);
router.post('/send-otp', protect, sendBookingOTP);

//Adim Route
router.put('/:id/confirm',protect, admin , confirmBooking)

module.exports = router;