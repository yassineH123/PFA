// Routes pour les réservations
const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/booking.controller');
const authMiddleware = require('../middlewares/auth.middleware');

router.post('/book', authMiddleware, bookingController.create);
router.get('/my-bookings', authMiddleware, bookingController.getMyBookings);
router.get('/ride/:rideId', authMiddleware, bookingController.getRideBookings);
router.put('/:id/confirm', authMiddleware, bookingController.confirm);
router.put('/:id/cancel', authMiddleware, bookingController.cancel);

module.exports = router;


