// Configuration de la connexion à SQLite avec sql.js (JavaScript pur, pas de compilation)
const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

// Chemin vers la base de données
const DB_PATH = process.env.DB_PATH || path.join(__dirname, '../database.sqlite');

let db = null;
let SQL = null;

// Helper pour convertir les résultats sql.js en objets
const resultToObject = (result) => {
  if (!result || result.length === 0 || !result[0].values || result[0].values.length === 0) {
    return null;
  }
  const columns = result[0].columns;
  return result[0].values.map(row => {
    const obj = {};
    columns.forEach((col, i) => {
      obj[col] = row[i];
    });
    return obj;
  });
};

const resultToSingleObject = (result) => {
  const rows = resultToObject(result);
  return rows && rows.length > 0 ? rows[0] : null;
};

// Helper pour échapper les chaînes SQL
const escapeSQL = (str) => {
  if (str === null || str === undefined) return 'NULL';
  return `'${String(str).replace(/'/g, "''")}'`;
};

const connectDB = async () => {
  try {
    if (!db) {
      // Initialiser sql.js
      SQL = await initSqlJs();
      
      // Charger la base de données existante ou créer une nouvelle
      let dbData = null;
      if (fs.existsSync(DB_PATH)) {
        const buffer = fs.readFileSync(DB_PATH);
        dbData = new Uint8Array(buffer);
      }
      
      db = new SQL.Database(dbData);
      
      // Activer les clés étrangères
      db.run('PRAGMA foreign_keys = ON;');
      
      // Créer les tables si elles n'existent pas
      initializeDatabase(db);
      
      // Sauvegarder périodiquement (toutes les 30 secondes)
      setInterval(() => {
        saveDatabase();
      }, 30000);
      
      // Sauvegarder à la fermeture
      process.on('SIGINT', () => {
        saveDatabase();
        if (db) {
          db.close();
        }
        process.exit(0);
      });
      
      process.on('SIGTERM', () => {
        saveDatabase();
        if (db) {
          db.close();
        }
        process.exit(0);
      });
      
      console.log('✅ SQLite connected (sql.js)');
    }
    return db;
  } catch (error) {
    console.error('❌ SQLite connection error:', error.message);
    process.exit(1);
  }
};

const saveDatabase = () => {
  if (db) {
    try {
      const data = db.export();
      const buffer = Buffer.from(data);
      fs.writeFileSync(DB_PATH, buffer);
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error.message);
    }
  }
};

const initializeDatabase = (database) => {
  // Table Users
  database.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT,
      phone TEXT,
      password TEXT NOT NULL,
      role TEXT DEFAULT 'user',
      verified INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Index unique pour email et phone (sql.js ne supporte pas UNIQUE dans CREATE TABLE de la même manière)
  database.run('CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users(email) WHERE email IS NOT NULL');
  database.run('CREATE UNIQUE INDEX IF NOT EXISTS idx_users_phone ON users(phone) WHERE phone IS NOT NULL');

  // Table OTP
  database.run(`
    CREATE TABLE IF NOT EXISTS otps (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      identifier TEXT NOT NULL,
      code TEXT NOT NULL,
      expires_at DATETIME NOT NULL,
      used INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Table Rides
  database.run(`
    CREATE TABLE IF NOT EXISTS rides (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      driver_id INTEGER NOT NULL,
      departure TEXT NOT NULL,
      destination TEXT NOT NULL,
      departure_date DATETIME NOT NULL,
      departure_time TEXT NOT NULL,
      available_seats INTEGER NOT NULL,
      price_per_seat REAL NOT NULL,
      description TEXT,
      status TEXT DEFAULT 'active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Table Bookings
  database.run(`
    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ride_id INTEGER NOT NULL,
      passenger_id INTEGER NOT NULL,
      seats INTEGER DEFAULT 1,
      total_price REAL NOT NULL,
      status TEXT DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Table Ratings
  database.run(`
    CREATE TABLE IF NOT EXISTS ratings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_id INTEGER NOT NULL,
      rater_id INTEGER NOT NULL,
      rated_id INTEGER NOT NULL,
      rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
      comment TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Table Messages
  database.run(`
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sender_id INTEGER NOT NULL,
      receiver_id INTEGER NOT NULL,
      booking_id INTEGER,
      content TEXT NOT NULL,
      read INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Index pour améliorer les performances
  database.run('CREATE INDEX IF NOT EXISTS idx_rides_driver ON rides(driver_id)');
  database.run('CREATE INDEX IF NOT EXISTS idx_rides_departure_date ON rides(departure_date)');
  database.run('CREATE INDEX IF NOT EXISTS idx_bookings_ride ON bookings(ride_id)');
  database.run('CREATE INDEX IF NOT EXISTS idx_bookings_passenger ON bookings(passenger_id)');
  database.run('CREATE INDEX IF NOT EXISTS idx_messages_sender ON messages(sender_id)');
  database.run('CREATE INDEX IF NOT EXISTS idx_messages_receiver ON messages(receiver_id)');
  database.run('CREATE INDEX IF NOT EXISTS idx_otps_identifier ON otps(identifier)');

  // Sauvegarder après initialisation
  saveDatabase();

  console.log('✅ Database tables initialized');
};

const getDB = () => {
  if (!db) {
    throw new Error('Database not connected. Call connectDB() first.');
  }
  return db;
};

const closeDB = () => {
  if (db) {
    saveDatabase();
    db.close();
    db = null;
    console.log('✅ SQLite connection closed');
  }
};

module.exports = {
  connectDB,
  getDB,
  closeDB,
  saveDatabase,
  resultToObject,
  resultToSingleObject,
  escapeSQL
};
