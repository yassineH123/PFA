// Modèle Message pour SQLite
const { getDB } = require('../config/db');

class Message {
  static create(messageData) {
    const db = getDB();
    const { sender_id, receiver_id, booking_id, content } = messageData;

    const stmt = db.prepare(`
      INSERT INTO messages (sender_id, receiver_id, booking_id, content)
      VALUES (?, ?, ?, ?)
    `);

    const result = stmt.run(sender_id, receiver_id, booking_id || null, content);
    return this.findById(result.lastInsertRowid);
  }

  static findById(id) {
    const db = getDB();
    return db.prepare(`
      SELECT m.*,
             u_sender.name as sender_name,
             u_receiver.name as receiver_name
      FROM messages m
      JOIN users u_sender ON m.sender_id = u_sender.id
      JOIN users u_receiver ON m.receiver_id = u_receiver.id
      WHERE m.id = ?
    `).get(id);
  }

  static getConversation(userId1, userId2, bookingId = null) {
    const db = getDB();
    let query = `
      SELECT m.*,
             u_sender.name as sender_name
      FROM messages m
      JOIN users u_sender ON m.sender_id = u_sender.id
      WHERE ((m.sender_id = ? AND m.receiver_id = ?) 
             OR (m.sender_id = ? AND m.receiver_id = ?))
    `;

    const params = [userId1, userId2, userId2, userId1];

    if (bookingId) {
      query += ' AND m.booking_id = ?';
      params.push(bookingId);
    }

    query += ' ORDER BY m.created_at ASC';

    return db.prepare(query).all(...params);
  }

  static getUserConversations(userId) {
    const db = getDB();
    return db.prepare(`
      SELECT DISTINCT
        CASE 
          WHEN m.sender_id = ? THEN m.receiver_id
          ELSE m.sender_id
        END as other_user_id,
        u.name as other_user_name,
        u.email as other_user_email,
        (SELECT content FROM messages 
         WHERE (sender_id = ? AND receiver_id = other_user_id) 
            OR (sender_id = other_user_id AND receiver_id = ?)
         ORDER BY created_at DESC LIMIT 1) as last_message,
        (SELECT created_at FROM messages 
         WHERE (sender_id = ? AND receiver_id = other_user_id) 
            OR (sender_id = other_user_id AND receiver_id = ?)
         ORDER BY created_at DESC LIMIT 1) as last_message_date,
        (SELECT COUNT(*) FROM messages 
         WHERE receiver_id = ? AND sender_id = other_user_id AND read = 0) as unread_count
      FROM messages m
      JOIN users u ON (CASE WHEN m.sender_id = ? THEN m.receiver_id ELSE m.sender_id END) = u.id
      WHERE m.sender_id = ? OR m.receiver_id = ?
      ORDER BY last_message_date DESC
    `).all(userId, userId, userId, userId, userId, userId, userId, userId, userId);
  }

  static markAsRead(messageIds, userId) {
    const db = getDB();
    const placeholders = messageIds.map(() => '?').join(',');
    const stmt = db.prepare(`
      UPDATE messages 
      SET read = 1 
      WHERE id IN (${placeholders}) AND receiver_id = ?
    `);
    return stmt.run(...messageIds, userId);
  }

  static getUnreadCount(userId) {
    const db = getDB();
    const result = db.prepare(`
      SELECT COUNT(*) as count
      FROM messages
      WHERE receiver_id = ? AND read = 0
    `).get(userId);
    return result.count || 0;
  }
}

module.exports = Message;


