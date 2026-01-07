// Routes pour la messagerie
const express = require('express');
const router = express.Router();
const messageController = require('../controllers/message.controller');
const authMiddleware = require('../middlewares/auth.middleware');

router.post('/', authMiddleware, messageController.send);
router.get('/conversations', authMiddleware, messageController.getConversations);
router.get('/conversation/:userId', authMiddleware, messageController.getConversation);
router.get('/unread-count', authMiddleware, messageController.getUnreadCount);
router.put('/mark-read', authMiddleware, messageController.markAsRead);

module.exports = router;


