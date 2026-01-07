// Routes de paiement
const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');
const authMiddleware = require('../middlewares/auth.middleware');

// Route webhook (sans authentification, Stripe signe la requête)
router.post('/webhook', express.raw({ type: 'application/json' }), paymentController.handleWebhook);

// Routes protégées
router.post('/create-session', authMiddleware, paymentController.createPaymentSession);
router.post('/verify', authMiddleware, paymentController.verifyPayment);

module.exports = router;
