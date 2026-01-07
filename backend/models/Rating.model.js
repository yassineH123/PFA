// Modèle Rating pour SQLite
const { getDB } = require('../config/db');

class Rating {
  static create(ratingData) {
    const db = getDB();
    const { booking_id, rater_id, rated_id, rating, comment } = ratingData;

    // Vérifier si une note existe déjà pour cette réservation
    const existing = db.prepare(`
      SELECT * FROM ratings 
      WHERE booking_id = ? AND rater_id = ?
    `).get(booking_id, rater_id);

    if (existing) {
      throw new Error('Vous avez déjà noté cette réservation');
    }

    const stmt = db.prepare(`
      INSERT INTO ratings (booking_id, rater_id, rated_id, rating, comment)
      VALUES (?, ?, ?, ?, ?)
    `);

    const result = stmt.run(booking_id, rater_id, rated_id, rating, comment || null);
    return this.findById(result.lastInsertRowid);
  }

  static findById(id) {
    const db = getDB();
    return db.prepare(`
      SELECT r.*,
             u_rater.name as rater_name,
             u_rated.name as rated_name
      FROM ratings r
      JOIN users u_rater ON r.rater_id = u_rater.id
      JOIN users u_rated ON r.rated_id = u_rated.id
      WHERE r.id = ?
    `).get(id);
  }

  static findByUser(userId) {
    const db = getDB();
    return db.prepare(`
      SELECT r.*,
             u_rater.name as rater_name
      FROM ratings r
      JOIN users u_rater ON r.rater_id = u_rater.id
      WHERE r.rated_id = ?
      ORDER BY r.created_at DESC
    `).all(userId);
  }

  static getAverageRating(userId) {
    const db = getDB();
    const result = db.prepare(`
      SELECT 
        AVG(rating) as average_rating,
        COUNT(*) as total_ratings
      FROM ratings
      WHERE rated_id = ?
    `).get(userId);

    return {
      average: result.average_rating ? parseFloat(result.average_rating.toFixed(2)) : 0,
      total: result.total_ratings || 0
    };
  }

  static findByBooking(bookingId) {
    const db = getDB();
    return db.prepare(`
      SELECT r.*,
             u_rater.name as rater_name
      FROM ratings r
      JOIN users u_rater ON r.rater_id = u_rater.id
      WHERE r.booking_id = ?
    `).all(bookingId);
  }
}

module.exports = Rating;


