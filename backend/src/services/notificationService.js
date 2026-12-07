import notificationRepository from '../repositories/notificationRepository.js';
import logger from '../utils/logger.js';
import { emitToUser } from '../utils/socket.js';

class NotificationService {
    /**
     * Create and send notification
     */
    async sendNotification(userId, type, payload) {
        try {
            const notification = await notificationRepository.create({
                user_id: userId,
                type,
                payload
            });

            // Emit via socket for real-time in-app notification
            emitToUser(userId, 'notification', notification);

            // Trigger push notification if subscriptions exist
            const subscriptions = await notificationRepository.getPushSubscriptions(userId);
            if (subscriptions && subscriptions.length > 0) {
                logger.info('Triggering push notifications', { userId, count: subscriptions.length });
                // In a real app: webpush.sendNotification(sub, JSON.stringify(payload))
            }

            return notification;
        } catch (error) {
            logger.error('Send notification failed', error);
            throw error;
        }
    }

    /**
     * Get user notifications
     */
    async getNotifications(userId, pagination) {
        try {
            return await notificationRepository.findByUserId(userId, pagination);
        } catch (error) {
            logger.error('Get notifications failed', error);
            throw error;
        }
    }

    /**
     * Mark as read
     */
    async markAsRead(notificationId, userId) {
        try {
            return await notificationRepository.markAsRead(notificationId, userId);
        } catch (error) {
            logger.error('Mark notification read failed', error);
            throw error;
        }
    }

    /**
     * Mark all as read
     */
    async markAllRead(userId) {
        try {
            return await notificationRepository.markAllAsRead(userId);
        } catch (error) {
            logger.error('Mark all notifications read failed', error);
            throw error;
        }
    }

    /**
     * Mark message notifications for a thread as read
     */
    async markMessagesAsRead(userId, threadId) {
        try {
            return await notificationRepository.markThreadNotificationsAsRead(userId, threadId);
        } catch (error) {
            logger.error('Mark thread notifications read failed', error);
            throw error;
        }
    }

    /**
     * Subscribe to push
     */
    async subscribePush(userId, subscription) {
        try {
            return await notificationRepository.savePushSubscription(userId, subscription);
        } catch (error) {
            logger.error('Push subscription failed', error);
            throw error;
        }
    }

    /**
     * Unsubscribe from push
     */
    async unsubscribePush(userId, subscription) {
        try {
            return await notificationRepository.removePushSubscription(userId, subscription);
        } catch (error) {
            logger.error('Push unsubscription failed', error);
            throw error;
        }
    }
}

export default new NotificationService();
