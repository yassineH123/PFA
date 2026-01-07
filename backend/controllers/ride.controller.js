// Contrôleur des trajets
const Ride = require('../models/Ride.model');
const Booking = require('../models/Booking.model');

class RideController {
  // Publier un trajet
  static async publish(req, res) {
    try {
      const {
        departure,
        destination,
        departure_date,
        departure_time,
        available_seats,
        price_per_seat,
        description
      } = req.body;

      // Validation
      if (!departure || !destination || !departure_date || !departure_time || 
          !available_seats || !price_per_seat) {
        return res.status(400).json({
          success: false,
          message: 'Tous les champs requis doivent être remplis'
        });
      }

      if (available_seats < 1 || available_seats > 8) {
        return res.status(400).json({
          success: false,
          message: 'Le nombre de places doit être entre 1 et 8'
        });
      }

      if (price_per_seat < 0) {
        return res.status(400).json({
          success: false,
          message: 'Le prix par place doit être positif'
        });
      }

      const rideData = {
        driver_id: req.user.id,
        departure,
        destination,
        departure_date,
        departure_time,
        available_seats: parseInt(available_seats),
        price_per_seat: parseFloat(price_per_seat),
        description
      };

      const ride = Ride.create(rideData);

      res.status(201).json({
        success: true,
        message: 'Trajet publié avec succès',
        data: { ride }
      });
    } catch (error) {
      console.error('Erreur publish:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la publication du trajet',
        error: error.message
      });
    }
  }

  // Rechercher des trajets
  static async search(req, res) {
    try {
      const filters = {
        departure: req.query.departure,
        destination: req.query.destination,
        departure_date: req.query.departure_date,
        min_price: req.query.min_price ? parseFloat(req.query.min_price) : undefined,
        max_price: req.query.max_price ? parseFloat(req.query.max_price) : undefined,
        available_seats: req.query.available_seats ? parseInt(req.query.available_seats) : undefined
      };

      const rides = Ride.search(filters);

      res.json({
        success: true,
        data: { rides, count: rides.length }
      });
    } catch (error) {
      console.error('Erreur search:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la recherche',
        error: error.message
      });
    }
  }

  // Obtenir un trajet par ID
  static async getById(req, res) {
    try {
      const { id } = req.params;
      const ride = Ride.findById(id);

      if (!ride) {
        return res.status(404).json({
          success: false,
          message: 'Trajet non trouvé'
        });
      }

      res.json({
        success: true,
        data: { ride }
      });
    } catch (error) {
      console.error('Erreur getById:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la récupération du trajet',
        error: error.message
      });
    }
  }

  // Obtenir mes trajets (conducteur)
  static async getMyRides(req, res) {
    try {
      const rides = Ride.findByDriver(req.user.id);

      res.json({
        success: true,
        data: { rides, count: rides.length }
      });
    } catch (error) {
      console.error('Erreur getMyRides:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la récupération de vos trajets',
        error: error.message
      });
    }
  }

  // Mettre à jour un trajet
  static async update(req, res) {
    try {
      const { id } = req.params;
      const ride = Ride.findById(id);

      if (!ride) {
        return res.status(404).json({
          success: false,
          message: 'Trajet non trouvé'
        });
      }

      if (ride.driver_id !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'Vous n\'êtes pas autorisé à modifier ce trajet'
        });
      }

      const updatedRide = Ride.update(id, req.body);

      res.json({
        success: true,
        message: 'Trajet mis à jour avec succès',
        data: { ride: updatedRide }
      });
    } catch (error) {
      console.error('Erreur update:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la mise à jour',
        error: error.message
      });
    }
  }

  // Annuler un trajet
  static async cancel(req, res) {
    try {
      const { id } = req.params;
      const ride = Ride.findById(id);

      if (!ride) {
        return res.status(404).json({
          success: false,
          message: 'Trajet non trouvé'
        });
      }

      if (ride.driver_id !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'Vous n\'êtes pas autorisé à annuler ce trajet'
        });
      }

      const cancelledRide = Ride.delete(id);

      res.json({
        success: true,
        message: 'Trajet annulé avec succès',
        data: { ride: cancelledRide }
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

module.exports = RideController;


