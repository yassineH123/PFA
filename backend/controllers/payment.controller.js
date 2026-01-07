// Contrôleur de paiement avec Stripe
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

class PaymentController {
  // Créer une session de paiement Stripe
  static async createPaymentSession(req, res) {
    try {
      const { bookingId, amount, currency = 'mad', description } = req.body;
      const userId = req.user.id;

      if (!bookingId || !amount) {
        return res.status(400).json({
          success: false,
          message: 'bookingId et amount sont requis'
        });
      }

      // Si Stripe n'est pas configuré, simuler le paiement en développement
      if (!process.env.STRIPE_SECRET_KEY) {
        console.log('⚠️ Stripe non configuré - Mode développement');
        return res.json({
          success: true,
          message: 'Paiement simulé (Stripe non configuré)',
          data: {
            paymentId: `dev_${Date.now()}`,
            status: 'succeeded',
            amount,
            currency
          }
        });
      }

      // Créer une session de paiement Stripe
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: currency.toLowerCase(),
              product_data: {
                name: description || 'Réservation Covoiturage Maroc',
              },
              unit_amount: Math.round(amount * 100), // Stripe utilise les centimes
            },
            quantity: 1,
          },
        ],
        mode: 'payment',
        success_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/pages/booking.html?success=true&bookingId=${bookingId}`,
        cancel_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/pages/booking.html?canceled=true`,
        metadata: {
          bookingId,
          userId: userId.toString(),
        },
      });

      res.json({
        success: true,
        message: 'Session de paiement créée',
        data: {
          sessionId: session.id,
          url: session.url,
        }
      });
    } catch (error) {
      console.error('Erreur création session Stripe:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la création de la session de paiement',
        error: error.message
      });
    }
  }

  // Vérifier le statut d'un paiement
  static async verifyPayment(req, res) {
    try {
      const { sessionId } = req.body;

      if (!sessionId) {
        return res.status(400).json({
          success: false,
          message: 'sessionId requis'
        });
      }

      // Si Stripe n'est pas configuré
      if (!process.env.STRIPE_SECRET_KEY) {
        return res.json({
          success: true,
          data: {
            status: 'succeeded',
            message: 'Paiement simulé en développement'
          }
        });
      }

      const session = await stripe.checkout.sessions.retrieve(sessionId);

      res.json({
        success: true,
        data: {
          status: session.payment_status,
          amount: session.amount_total / 100,
          currency: session.currency,
          bookingId: session.metadata?.bookingId,
        }
      });
    } catch (error) {
      console.error('Erreur vérification paiement:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la vérification du paiement',
        error: error.message
      });
    }
  }

  // Webhook Stripe (pour les notifications)
  static async handleWebhook(req, res) {
    try {
      const sig = req.headers['stripe-signature'];
      const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

      if (!endpointSecret) {
        console.log('⚠️ Webhook secret non configuré');
        return res.status(400).send('Webhook secret non configuré');
      }

      let event;

      try {
        event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
      } catch (err) {
        console.error('Erreur webhook:', err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
      }

      // Gérer les événements
      switch (event.type) {
        case 'checkout.session.completed':
          const session = event.data.object;
          console.log('✅ Paiement réussi:', session.id);
          // Mettre à jour le statut de la réservation ici
          // await Booking.updatePaymentStatus(session.metadata.bookingId, 'paid');
          break;
        default:
          console.log(`Événement non géré: ${event.type}`);
      }

      res.json({ received: true });
    } catch (error) {
      console.error('Erreur webhook:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors du traitement du webhook',
        error: error.message
      });
    }
  }
}

module.exports = PaymentController;
