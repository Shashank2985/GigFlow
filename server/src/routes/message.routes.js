const express = require('express');
const router = express.Router();
const { getMessages, sendMessage, getConversations } = require('../controllers/message.controller');
const { protect } = require('../middlewares/auth.middleware');

router.get('/conversations', protect, getConversations);

router.route('/:gigId')
    .get(protect, getMessages)
    .post(protect, sendMessage);

module.exports = router;
