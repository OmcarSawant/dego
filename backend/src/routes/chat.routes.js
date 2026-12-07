import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { successResponse, getPaginationParams } from '../utils/helpers.js';
import { messageValidation } from '../middleware/validator.js';
import { validate } from '../utils/validators.js';
import chatService from '../services/chatService.js';

const router = express.Router();

// All chat routes require authentication
router.use(authenticate);

// =====================================================
// CHAT OPERATIONS ROUTES
// =====================================================

/**
 * @route   GET /api/chat/threads
 * @desc    Get all chat threads for user
 * @access  Private
 */
router.get('/threads', async (req, res, next) => {
    try {
        const result = await chatService.getConversations(req.user.userId, req.user.role || 'creator');
        res.json(successResponse(result, 'Chat threads retrieved'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/chat/threads/:id
 * @desc    Get specific chat thread messages
 * @access  Private
 */
router.get('/threads/:id', async (req, res, next) => {
    try {
        const { id } = req.params;
        const pagination = getPaginationParams(req);
        const messages = await chatService.getMessages(id, req.user.userId, pagination);
        res.json(successResponse({ messages }, 'Messages retrieved'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/chat/start
 * @desc    Start or get a conversation
 * @access  Private
 */
router.post('/start', async (req, res, next) => {
    try {
        const { creatorId, businessId, campaignId } = req.body;
        const result = await chatService.startConversation(creatorId, businessId, campaignId, req.user.role || 'business');
        res.status(201).json(successResponse(result, 'Conversation started'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/chat/send-message
 * @desc    Send message in thread
 * @access  Private
 */
router.post('/send-message', messageValidation.send, validate, async (req, res, next) => {
    try {
        const { threadId, message } = req.body;
        const result = await chatService.sendMessage(threadId, req.user.userId, message);
        res.status(201).json(successResponse(result, 'Message sent'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/chat/send-attachment
 * @desc    Send attachment in thread
 * @access  Private
 */
router.post('/send-attachment', async (req, res, next) => {
    try {
        const { threadId, attachmentUrl } = req.body;
        const result = await chatService.sendMessage(threadId, req.user.userId, null, attachmentUrl);
        res.status(201).json(successResponse(result, 'Attachment sent'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   PATCH /api/chat/mark-read
 * @desc    Mark messages as read
 * @access  Private
 */
router.patch('/mark-read', async (req, res, next) => {
    try {
        const { threadId } = req.body;
        await chatService.markAsRead(threadId, req.user.userId);
        res.json(successResponse(null, 'Messages marked as read'));
    } catch (error) {
        next(error);
    }
});

export default router;
