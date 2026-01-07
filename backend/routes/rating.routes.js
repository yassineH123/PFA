// Routes pour les notes et avis
const express = require('express');
const router = express.Router();
const ratingController = require('../controllers/rating.controller');
const authMiddleware = require('../middlewares/auth.middleware');

router.post('/', authMiddleware, ratingController.create);
router.get('/user/:userId', ratingController.getUserRatings);
router.get('/booking/:bookingId', authMiddleware, ratingController.getBookingRatings);

module.exports = router;


