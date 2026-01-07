// Contrôleur des réservations
const Booking = require('../models/Booking.model');
const Ride = require('../models/Ride.model');

class BookingController {
  // Créer une réservation
  static async create(req, res) {
    try {
      const { ride_id, seats } = req.body;

      if (!ride_id || !seats) {
        return res.status(400).json({
          success: false,
          message: 'ID du trajet et nombre de places requis'
        });
      }

      const ride = Ride.findById(ride_id);
      
      if (!ride) {
        return res.status(404).json({
          success: false,
          message: 'Trajet non trouvé'
        });
      }

      if (ride.driver_id === req.user.id) {
        return res.status(400).json({
          success: false,
          message: 'Vous ne pouvez pas réserver votre propre trajet'
        });
      }

      if (ride.status !== 'active') {
        return res.status(400).json({
          success: false,
          message: 'Ce trajet n\'est plus disponible'
        });
      }

      // Vérifier les places disponibles
      const bookedSeats = ride.booked_seats || 0;
      const availableSeats = ride.available_seats - bookedSeats;

      if (seats > availableSeats) {
        return res.status(400).json({
          success: false,
          message: `Seulement ${availableSeats} place(s) disponible(s)`
        });
      }

      const total_price = seats * ride.price_per_seat;

      const bookingData = {
        ride_id,
        passenger_id: req.user.id,
        seats: parseInt(seats),
        total_price
      };

      const booking = Booking.create(bookingData);

      res.status(201).json({
        success: true,
        message: 'Réservation créée avec succès',
        data: { booking }
      });
    } catch (error) {
      console.error('Erreur create booking:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la création de la réservation',
        error: error.message
      });
    }
  }

  // Obtenir mes réservations
  static async getMyBookings(req, res) {
    try {
      const type = req.query.type || '';
      const bookings = Booking.findByPassenger(req.user.id, type);

      res.json({
        success: true,
        data: { bookings, count: bookings.length }
      });
    } catch (error) {
      console.error('Erreur getMyBookings:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la récupération des réservations',
        error: error.message
      });
    }
  }

  // Obtenir les réservations d'un trajet (pour le conducteur)
  static async getRideBookings(req, res) {
    try {
      const { rideId } = req.params;
      const ride = Ride.findById(rideId);

      if (!ride) {
        return res.status(404).json({
          success: false,
          message: 'Trajet non trouvé'
        });
      }

      if (ride.driver_id !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'Vous n\'êtes pas autorisé à voir ces réservations'
        });
      }

      const bookings = Booking.findByRide(rideId);

      res.json({
        success: true,
        data: { bookings, count: bookings.length }
      });
    } catch (error) {
      console.error('Erreur getRideBookings:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la récupération des réservations',
        error: error.message
      });
    }
  }

  // Confirmer une réservation
  static async confirm(req, res) {
    try {
      const { id } = req.params;
      const booking = Booking.findById(id);

      if (!booking) {
        return res.status(404).json({
          success: false,
          message: 'Réservation non trouvée'
        });
      }

      const ride = Ride.findById(booking.ride_id);

      if (ride.driver_id !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'Vous n\'êtes pas autorisé à confirmer cette réservation'
        });
      }

      const confirmedBooking = Booking.confirm(id);

      res.json({
        success: true,
        message: 'Réservation confirmée',
        data: { booking: confirmedBooking }
      });
    } catch (error) {
      console.error('Erreur confirm:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la confirmation',
        error: error.message
      });
    }
  }

  // Annuler une réservation
  static async cancel(req, res) {
    try {
      const { id } = req.params;
      const booking = Booking.findById(id);

      if (!booking) {
        return res.status(404).json({
          success: false,
          message: 'Réservation non trouvée'
        });
      }

      // Vérifier que l'utilisateur est le passager ou le conducteur
      const ride = Ride.findById(booking.ride_id);
      if (booking.passenger_id !== req.user.id && ride.driver_id !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'Vous n\'êtes pas autorisé à annuler cette réservation'
        });
      }

      const cancelledBooking = Booking.cancel(id);

      res.json({
        success: true,
        message: 'Réservation annulée',
        data: { booking: cancelledBooking }
      });
    } catch (error) {
      console.error('Erreur cancel:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de l\'annulation',
        error: error.message
      });
    }
  }
}

module.exports = BookingController;

