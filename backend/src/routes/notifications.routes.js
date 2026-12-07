import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { successResponse, paginatedResponse, getPaginationParams } from '../utils/helpers.js';

const router = express.Router();

import notificationService from '../services/notificationService.js';

/**
 * @route   GET /api/notifications
 * @desc    Get all notifications for user
 * @access  Private
 */
router.get('/', authenticate, async (req, res, next) => {
    try {
        const pagination = getPaginationParams(req);
        const notifications = await notificationService.getNotifications(req.user.userId, pagination);

        res.json(
            successResponse(notifications, 'Notifications retrieved')
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   PATCH /api/notifications/mark-read
 * @desc    Mark notification as read
 * @access  Private
 */
router.patch('/mark-read', authenticate, async (req, res, next) => {
    try {
        const { notificationId } = req.body;
        await notificationService.markAsRead(notificationId, req.user.userId);

        res.json(
            successResponse(null, 'Notification marked as read')
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   PATCH /api/notifications/mark-all-read
 * @desc    Mark all notifications as read
 * @access  Private
 */
router.patch('/mark-all-read', authenticate, async (req, res, next) => {
    try {
        await notificationService.markAllRead(req.user.userId);

        res.json(
            successResponse(null, 'All notifications marked as read')
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   PATCH /api/notifications/mark-messages-read
 * @desc    Mark message notifications for a thread as read
 * @access  Private
 */
router.patch('/mark-messages-read', authenticate, async (req, res, next) => {
    try {
        const { threadId } = req.body;
        await notificationService.markMessagesAsRead(req.user.userId, threadId);

        res.json(
            successResponse(null, 'Message notifications marked as read')
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/notifications/subscribe-push
 * @desc    Subscribe to push notifications
 * @access  Private
 */
router.post('/subscribe-push', authenticate, async (req, res, next) => {
    try {
        const { subscription } = req.body;
        await notificationService.subscribePush(req.user.userId, subscription);

        res.json(
            successResponse(null, 'Subscribed to push notifications')
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/notifications/unsubscribe-push
 * @desc    Unsubscribe from push notifications
 * @access  Private
 */
router.post('/unsubscribe-push', authenticate, async (req, res, next) => {
    try {
        const { subscription } = req.body;
        await notificationService.unsubscribePush(req.user.userId, subscription);

        res.json(
            successResponse(null, 'Unsubscribed from push notifications')
        );
    } catch (error) {
        next(error);
    }
});

export default router;
