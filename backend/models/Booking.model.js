// Modèle Booking pour SQLite
const { getDB } = require('../config/db');

class Booking {
  static create(bookingData) {
    const db = getDB();
    const { ride_id, passenger_id, seats, total_price } = bookingData;

    const stmt = db.prepare(`
      INSERT INTO bookings (ride_id, passenger_id, seats, total_price)
      VALUES (?, ?, ?, ?)
    `);

    const result = stmt.run(ride_id, passenger_id, seats, total_price);
    return this.findById(result.lastInsertRowid);
  }

  static findById(id) {
    const db = getDB();
    return db.prepare(`
      SELECT b.*,
             r.departure, r.destination, r.departure_date, r.departure_time,
             r.price_per_seat, r.driver_id,
             u_driver.name as driver_name, u_driver.email as driver_email,
             u_passenger.name as passenger_name, u_passenger.email as passenger_email
      FROM bookings b
      JOIN rides r ON b.ride_id = r.id
      JOIN users u_driver ON r.driver_id = u_driver.id
      JOIN users u_passenger ON b.passenger_id = u_passenger.id
      WHERE b.id = ?
    `).get(id);
  }

  static findByPassenger(passengerId, type = '') {
    const db = getDB();
    let query = `
      SELECT b.*,
             r.departure, r.destination, r.departure_date, r.departure_time,
             r.price_per_seat,
             u_driver.name as driver_name, u_driver.email as driver_email
      FROM bookings b
      JOIN rides r ON b.ride_id = r.id
      JOIN users u_driver ON r.driver_id = u_driver.id
      WHERE b.passenger_id = ?
    `;

    if (type === 'upcoming') {
      query += ` AND r.departure_date >= DATE('now') AND b.status IN ('pending', 'confirmed')`;
    } else if (type === 'past') {
      query += ` AND (r.departure_date < DATE('now') OR b.status = 'completed')`;
    }

    query += ' ORDER BY r.departure_date DESC, b.created_at DESC';

    return db.prepare(query).all(passengerId);
  }

  static findByRide(rideId) {
    const db = getDB();
    return db.prepare(`
      SELECT b.*,
             u.name as passenger_name, u.email as passenger_email, u.phone as passenger_phone
      FROM bookings b
      JOIN users u ON b.passenger_id = u.id
      WHERE b.ride_id = ?
      ORDER BY b.created_at DESC
    `).all(rideId);
  }

  static findByDriver(driverId) {
    const db = getDB();
    return db.prepare(`
      SELECT b.*,
             r.departure, r.destination, r.departure_date, r.departure_time,
             u.name as passenger_name, u.email as passenger_email, u.phone as passenger_phone
      FROM bookings b
      JOIN rides r ON b.ride_id = r.id
      JOIN users u ON b.passenger_id = u.id
      WHERE r.driver_id = ?
      ORDER BY r.departure_date DESC, b.created_at DESC
    `).all(driverId);
  }

  static updateStatus(id, status) {
    const db = getDB();
    const allowedStatuses = ['pending', 'confirmed', 'cancelled', 'completed'];
    
    if (!allowedStatuses.includes(status)) {
      throw new Error('Statut invalide');
    }

    const stmt = db.prepare(`
      UPDATE bookings 
      SET status = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);
    stmt.run(status, id);
    return this.findById(id);
  }

  static confirm(id) {
    return this.updateStatus(id, 'confirmed');
  }

  static cancel(id) {
    return this.updateStatus(id, 'cancelled');
  }

  static complete(id) {
    return this.updateStatus(id, 'completed');
  }
}

module.exports = Booking;

