// Modèle OTP pour SQLite avec sql.js
const { getDB, resultToSingleObject, escapeSQL } = require('../config/db');
const { generateOTP, getExpirationDate, isValidOTP } = require('../utils/otp');

class OTP {
  static create(identifier) {
    const db = getDB();
    const code = generateOTP();
    const expiresAt = getExpirationDate();

    // Marquer les anciens OTP comme utilisés
    db.run(`
      UPDATE otps 
      SET used = 1 
      WHERE identifier = ${escapeSQL(identifier)} AND used = 0
    `);

    // Créer le nouveau OTP
    db.run(`
      INSERT INTO otps (identifier, code, expires_at)
      VALUES (${escapeSQL(identifier)}, ${escapeSQL(code)}, ${escapeSQL(expiresAt)})
    `);
    
    const result = db.exec('SELECT last_insert_rowid() as id');
    const id = result[0].values[0][0];
    
    return {
      id,
      identifier,
      code,
      expires_at: expiresAt
    };
  }

  static findByCode(identifier, code) {
    const db = getDB();
    const result = db.exec(`
      SELECT * FROM otps 
      WHERE identifier = ${escapeSQL(identifier)} AND code = ${escapeSQL(code)} 
      ORDER BY created_at DESC 
      LIMIT 1
    `);
    return resultToSingleObject(result);
  }

  static verify(identifier, code) {
    const otpRecord = this.findByCode(identifier, code);
    
    if (!otpRecord) {
      return { valid: false, message: 'Code OTP incorrect' };
    }

    if (!isValidOTP(otpRecord)) {
      return { valid: false, message: 'Code OTP expiré ou déjà utilisé' };
    }

    // Marquer comme utilisé
    const db = getDB();
    db.run(`UPDATE otps SET used = 1 WHERE id = ${otpRecord.id}`);

    return { valid: true, message: 'Code OTP valide' };
  }

  static deleteExpired() {
    const db = getDB();
    const now = new Date().toISOString();
    db.run(`DELETE FROM otps WHERE expires_at < ${escapeSQL(now)}`);
  }
}

module.exports = OTP;
