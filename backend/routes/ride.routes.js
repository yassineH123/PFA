// Routes des trajets
const express = require('express');
const router = express.Router();
const rideController = require('../controllers/ride.controller');
const authMiddleware = require('../middlewares/auth.middleware');

// Routes publiques
router.get('/search', rideController.search);
router.get('/:id', rideController.getById);

// Routes protégées
router.post('/publish', authMiddleware, rideController.publish);
router.get('/my-rides', authMiddleware, rideController.getMyRides);
router.put('/:id', authMiddleware, rideController.update);
router.delete('/:id', authMiddleware, rideController.cancel);

module.exports = router;


