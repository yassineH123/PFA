// Modèle Ride pour SQLite
const { getDB } = require('../config/db');

class Ride {
  static create(rideData) {
    const db = getDB();
    const {
      driver_id,
      departure,
      destination,
      departure_date,
      departure_time,
      available_seats,
      price_per_seat,
      description
    } = rideData;

    const stmt = db.prepare(`
      INSERT INTO rides (
        driver_id, departure, destination, departure_date, 
        departure_time, available_seats, price_per_seat, description
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      driver_id,
      departure,
      destination,
      departure_date,
      departure_time,
      available_seats,
      price_per_seat,
      description || null
    );

    return this.findById(result.lastInsertRowid);
  }

  static findById(id) {
    const db = getDB();
    const ride = db.prepare(`
      SELECT r.*, 
             u.name as driver_name,
             u.email as driver_email,
             u.phone as driver_phone
      FROM rides r
      JOIN users u ON r.driver_id = u.id
      WHERE r.id = ?
    `).get(id);

    if (ride) {
      // Calculer les places disponibles
      const bookedSeats = db.prepare(`
        SELECT COALESCE(SUM(seats), 0) as total_booked
        FROM bookings
        WHERE ride_id = ? AND status IN ('pending', 'confirmed')
      `).get(id);

      ride.available_seats = ride.available_seats - (bookedSeats.total_booked || 0);
    }

    return ride;
  }

  static search(filters) {
    const db = getDB();
    const {
      departure,
      destination,
      departure_date,
      min_price,
      max_price,
      available_seats
    } = filters;

    let query = `
      SELECT r.*, 
             u.name as driver_name,
             u.email as driver_email,
             u.phone as driver_phone,
             (SELECT COALESCE(SUM(b.seats), 0) 
              FROM bookings b 
              WHERE b.ride_id = r.id AND b.status IN ('pending', 'confirmed')) as booked_seats
      FROM rides r
      JOIN users u ON r.driver_id = u.id
      WHERE r.status = 'active'
    `;

    const conditions = [];
    const params = [];

    if (departure) {
      conditions.push('r.departure LIKE ?');
      params.push(`%${departure}%`);
    }

    if (destination) {
      conditions.push('r.destination LIKE ?');
      params.push(`%${destination}%`);
    }

    if (departure_date) {
      conditions.push('DATE(r.departure_date) = DATE(?)');
      params.push(departure_date);
    }

    if (min_price !== undefined) {
      conditions.push('r.price_per_seat >= ?');
      params.push(min_price);
    }

    if (max_price !== undefined) {
      conditions.push('r.price_per_seat <= ?');
      params.push(max_price);
    }

    if (conditions.length > 0) {
      query += ' AND ' + conditions.join(' AND ');
    }

    query += ' ORDER BY r.departure_date ASC, r.departure_time ASC';

    const rides = db.prepare(query).all(...params);

    // Filtrer par places disponibles si nécessaire
    let filteredRides = rides;
    if (available_seats !== undefined) {
      filteredRides = rides.filter(ride => {
        const remaining = ride.available_seats - (ride.booked_seats || 0);
        return remaining >= available_seats;
      });
    }

    return filteredRides.map(ride => ({
      ...ride,
      available_seats: ride.available_seats - (ride.booked_seats || 0)
    }));
  }

  static findByDriver(driverId) {
    const db = getDB();
    return db.prepare(`
      SELECT r.*,
             (SELECT COALESCE(SUM(b.seats), 0) 
              FROM bookings b 
              WHERE b.ride_id = r.id AND b.status IN ('pending', 'confirmed')) as booked_seats
      FROM rides r
      WHERE r.driver_id = ?
      ORDER BY r.departure_date DESC, r.created_at DESC
    `).all(driverId);
  }

  static update(id, updates) {
    const db = getDB();
    const allowedFields = [
      'departure', 'destination', 'departure_date', 'departure_time',
      'available_seats', 'price_per_seat', 'description', 'status'
    ];
    const fields = [];
    const values = [];

    for (const [key, value] of Object.entries(updates)) {
      if (allowedFields.includes(key) && value !== undefined) {
        fields.push(`${key} = ?`);
        values.push(value);
      }
    }

    if (fields.length === 0) return this.findById(id);

    fields.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);

    const stmt = db.prepare(`
      UPDATE rides 
      SET ${fields.join(', ')}
      WHERE id = ?
    `);
    stmt.run(...values);
    return this.findById(id);
  }

  static delete(id) {
    const db = getDB();
    const stmt = db.prepare('UPDATE rides SET status = ? WHERE id = ?');
    stmt.run('cancelled', id);
    return this.findById(id);
  }
}

module.exports = Ride;


