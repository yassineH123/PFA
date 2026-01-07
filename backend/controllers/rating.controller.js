// Contrôleur des notes et avis
const Rating = require('../models/Rating.model');
const Booking = require('../models/Booking.model');

class RatingController {
  // Créer une note
  static async create(req, res) {
    try {
      const { booking_id, rated_id, rating, comment } = req.body;

      if (!booking_id || !rated_id || !rating) {
        return res.status(400).json({
          success: false,
          message: 'ID de réservation, ID de l\'utilisateur noté et note sont requis'
        });
      }

      if (rating < 1 || rating > 5) {
        return res.status(400).json({
          success: false,
          message: 'La note doit être entre 1 et 5'
        });
      }

      // Vérifier que la réservation existe et appartient à l'utilisateur
      const booking = Booking.findById(booking_id);
      
      if (!booking) {
        return res.status(404).json({
          success: false,
          message: 'Réservation non trouvée'
        });
      }

      // L'utilisateur doit être soit le passager soit le conducteur
      if (booking.passenger_id !== req.user.id && booking.driver_id !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'Vous n\'êtes pas autorisé à noter cette réservation'
        });
      }

      // Ne peut pas se noter soi-même
      if (rated_id === req.user.id) {
        return res.status(400).json({
          success: false,
          message: 'Vous ne pouvez pas vous noter vous-même'
        });
      }

      const ratingData = {
        booking_id,
        rater_id: req.user.id,
        rated_id,
        rating: parseInt(rating),
        comment
      };

      const newRating = Rating.create(ratingData);

      res.status(201).json({
        success: true,
        message: 'Note créée avec succès',
        data: { rating: newRating }
      });
    } catch (error) {
      console.error('Erreur create rating:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Erreur lors de la création de la note',
        error: error.message
      });
    }
  }

  // Obtenir les notes d'un utilisateur
  static async getUserRatings(req, res) {
    try {
      const { userId } = req.params;
      const ratings = Rating.findByUser(userId);
      const average = Rating.getAverageRating(userId);

      res.json({
        success: true,
        data: {
          ratings,
          average: average.average,
          total: average.total,
          count: ratings.length
        }
      });
    } catch (error) {
      console.error('Erreur getUserRatings:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la récupération des notes',
        error: error.message
      });
    }
  }

  // Obtenir les notes d'une réservation
  static async getBookingRatings(req, res) {
    try {
      const { bookingId } = req.params;
      const ratings = Rating.findByBooking(bookingId);

      res.json({
        success: true,
        data: { ratings, count: ratings.length }
      });
    } catch (error) {
      console.error('Erreur getBookingRatings:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la récupération des notes',
        error: error.message
      });
    }
  }
}

module.exports = RatingController;


