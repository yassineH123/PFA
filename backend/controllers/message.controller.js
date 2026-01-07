// Contrôleur des messages
const Message = require('../models/Message.model');

class MessageController {
  // Envoyer un message
  static async send(req, res) {
    try {
      const { receiver_id, booking_id, content } = req.body;

      if (!receiver_id || !content) {
        return res.status(400).json({
          success: false,
          message: 'Destinataire et contenu du message requis'
        });
      }

      if (receiver_id === req.user.id) {
        return res.status(400).json({
          success: false,
          message: 'Vous ne pouvez pas vous envoyer un message'
        });
      }

      const messageData = {
        sender_id: req.user.id,
        receiver_id,
        booking_id: booking_id || null,
        content: content.trim()
      };

      const message = Message.create(messageData);

      res.status(201).json({
        success: true,
        message: 'Message envoyé',
        data: { message }
      });
    } catch (error) {
      console.error('Erreur send message:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de l\'envoi du message',
        error: error.message
      });
    }
  }

  // Obtenir une conversation
  static async getConversation(req, res) {
    try {
      const { userId } = req.params;
      const { bookingId } = req.query;

      if (userId === req.user.id) {
        return res.status(400).json({
          success: false,
          message: 'Vous ne pouvez pas récupérer votre propre conversation'
        });
      }

      const messages = Message.getConversation(req.user.id, userId, bookingId);

      // Marquer les messages comme lus
      const unreadIds = messages
        .filter(m => m.receiver_id === req.user.id && m.read === 0)
        .map(m => m.id);

      if (unreadIds.length > 0) {
        Message.markAsRead(unreadIds, req.user.id);
      }

      res.json({
        success: true,
        data: { messages, count: messages.length }
      });
    } catch (error) {
      console.error('Erreur getConversation:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la récupération de la conversation',
        error: error.message
      });
    }
  }

  // Obtenir toutes les conversations de l'utilisateur
  static async getConversations(req, res) {
    try {
      const conversations = Message.getUserConversations(req.user.id);

      res.json({
        success: true,
        data: { conversations, count: conversations.length }
      });
    } catch (error) {
      console.error('Erreur getConversations:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la récupération des conversations',
        error: error.message
      });
    }
  }

  // Obtenir le nombre de messages non lus
  static async getUnreadCount(req, res) {
    try {
      const count = Message.getUnreadCount(req.user.id);

      res.json({
        success: true,
        data: { unreadCount: count }
      });
    } catch (error) {
      console.error('Erreur getUnreadCount:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la récupération du nombre de messages non lus',
        error: error.message
      });
    }
  }

  // Marquer les messages comme lus
  static async markAsRead(req, res) {
    try {
      const { messageIds } = req.body;

      if (!messageIds || !Array.isArray(messageIds)) {
        return res.status(400).json({
          success: false,
          message: 'Liste des IDs de messages requis'
        });
      }

      Message.markAsRead(messageIds, req.user.id);

      res.json({
        success: true,
        message: 'Messages marqués comme lus'
      });
    } catch (error) {
      console.error('Erreur markAsRead:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur lors de la mise à jour',
        error: error.message
      });
    }
  }
}

module.exports = MessageController;


