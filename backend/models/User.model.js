// Modèle User pour SQLite avec sql.js
const { getDB, resultToSingleObject, resultToObject, escapeSQL } = require('../config/db');
const bcrypt = require('bcryptjs');

class User {
  static create(userData) {
    const db = getDB();
    const { name, email, phone, password } = userData;
    
    // Hasher le mot de passe
    const hashedPassword = bcrypt.hashSync(password, 10);
    
    db.run(`
      INSERT INTO users (name, email, phone, password)
      VALUES (${escapeSQL(name)}, ${escapeSQL(email)}, ${escapeSQL(phone)}, ${escapeSQL(hashedPassword)})
    `);
    
    const result = db.exec('SELECT last_insert_rowid() as id');
    const id = result[0].values[0][0];
    
    return this.findById(id);
  }

  static findById(id) {
    const db = getDB();
    const result = db.exec(`SELECT * FROM users WHERE id = ${parseInt(id)}`);
    const user = resultToSingleObject(result);
    
    if (user) {
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    }
    return null;
  }

  static findByEmail(email) {
    const db = getDB();
    const result = db.exec(`SELECT * FROM users WHERE email = ${escapeSQL(email)}`);
    return resultToSingleObject(result);
  }

  static findByPhone(phone) {
    const db = getDB();
    const result = db.exec(`SELECT * FROM users WHERE phone = ${escapeSQL(phone)}`);
    return resultToSingleObject(result);
  }

  static findByIdentifier(identifier) {
    const db = getDB();
    const escaped = escapeSQL(identifier);
    const result = db.exec(`
      SELECT * FROM users 
      WHERE email = ${escaped} OR phone = ${escaped}
    `);
    return resultToSingleObject(result);
  }

  static verifyPassword(user, password) {
    return bcrypt.compareSync(password, user.password);
  }

  static updateVerification(id, verified = true) {
    const db = getDB();
    db.run(`
      UPDATE users 
      SET verified = ${verified ? 1 : 0}, updated_at = datetime('now')
      WHERE id = ${parseInt(id)}
    `);
    return this.findById(id);
  }

  static update(id, updates) {
    const db = getDB();
    const allowedFields = ['name', 'email', 'phone'];
    const fields = [];

    for (const [key, value] of Object.entries(updates)) {
      if (allowedFields.includes(key) && value !== undefined) {
        fields.push(`${key} = ${escapeSQL(value)}`);
      }
    }

    if (fields.length === 0) return this.findById(id);

    fields.push("updated_at = datetime('now')");

    db.run(`
      UPDATE users 
      SET ${fields.join(', ')}
      WHERE id = ${parseInt(id)}
    `);
    return this.findById(id);
  }

  static updatePassword(id, newPassword) {
    const db = getDB();
    const hashedPassword = bcrypt.hashSync(newPassword, 10);
    db.run(`
      UPDATE users 
      SET password = ${escapeSQL(hashedPassword)}, updated_at = datetime('now')
      WHERE id = ${parseInt(id)}
    `);
    return this.findById(id);
  }
}

module.exports = User;
