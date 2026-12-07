import chatRepository from '../repositories/chatRepository.js';
import logger from '../utils/logger.js';
import { emitToUser } from '../utils/socket.js';
import notificationService from './notificationService.js';

class ChatService {
    /**
     * Start a new conversation
     * @param {String} creatorId
     * @param {String} businessId
     * @param {String} campaignId
     * @returns {Promise<Object>}
     */
    async startConversation(creatorId, businessId, campaignId = null, viewerRole = 'business') {
        try {
            // Check if thread already exists
            const existing = await chatRepository.findThread(campaignId, creatorId, businessId, viewerRole);
            if (existing) return existing;

            const threadRaw = await chatRepository.createThread({
                creator_id: creatorId,
                business_id: businessId,
                campaign_id: campaignId
            });

            // Fetch the expanded thread with participant info
            const thread = await chatRepository.findById(threadRaw.id, viewerRole);

            logger.info('Chat thread created', { threadId: thread.id });
            return thread;
        } catch (error) {
            logger.error('Start conversation failed', error);
            throw error;
        }
    }

    /**
     * Get all conversations for a user
     * @param {String} userId
     * @param {String} role
     * @returns {Promise<Array>}
     */
    async getConversations(userId, role) {
        try {
            return await chatRepository.getUserThreads(userId, role);
        } catch (error) {
            logger.error('Get conversations failed', error);
            throw error;
        }
    }

    /**
     * Send a message
     * @param {String} threadId
     * @param {String} senderId
     * @param {String} text
     * @param {String} attachmentUrl
     * @returns {Promise<Object>}
     */
    async sendMessage(threadId, senderId, text, attachmentUrl = null) {
        try {
            // Verify sender belongs to thread
            // We use 'business' as a default role for verification, 
            // the participant data isn't needed here just the IDs.
            const thread = await chatRepository.findById(threadId, 'business');
            if (!thread || (thread.creator_id !== senderId && thread.business_id !== senderId)) {
                throw new Error('Chat thread not found or access denied');
            }

            const message = await chatRepository.createMessage({
                thread_id: threadId,
                sender_id: senderId,
                message: text,
                attachment_url: attachmentUrl
            });

            // Trigger WebSocket notification for real-time delivery
            // Emit to both recipient AND sender (for multi-tab sync)
            const recipientId = thread.creator_id === senderId ? thread.business_id : thread.creator_id;

            // Notify recipient
            emitToUser(recipientId, 'new_message', {
                threadId,
                message
            });

            // Notify sender (all their tabs)
            emitToUser(senderId, 'new_message', {
                threadId,
                message
            });

            // Create platform notification for recipient
            try {
                const senderRole = thread.creator_id === senderId ? 'creator' : 'business';
                const recipientRole = senderRole === 'creator' ? 'business' : 'creator';

                await notificationService.sendNotification(recipientId, 'message', {
                    title: 'New Message',
                    description: `You have a new message from ${thread.participant?.name || 'a user'}`,
                    threadId,
                    link: `/${recipientRole}/messages?threadId=${threadId}`
                });
            } catch (notifError) {
                logger.error('Failed to create notification for message', notifError);
            }

            logger.info('Message sent', { threadId, senderId });
            return message;
        } catch (error) {
            logger.error('Send message failed', error);
            throw error;
        }
    }

    /**
     * Get message history
     * @param {String} threadId
     * @param {Object} pagination
     * @returns {Promise<Array>}
     */
    async getMessages(threadId, userId, pagination) {
        try {
            // Verify user belongs to thread
            const thread = await chatRepository.findById(threadId, 'business');
            if (!thread || (thread.creator_id !== userId && thread.business_id !== userId)) {
                throw new Error('Chat thread not found or access denied');
            }

            return await chatRepository.getThreadMessages(threadId, pagination);
        } catch (error) {
            logger.error('Get messages failed', error);
            throw error;
        }
    }

    /**
     * Mark thread messages as read
     */
    async markAsRead(threadId, userId) {
        try {
            await chatRepository.markMessagesAsRead(threadId, userId);
            logger.info('Messages marked as read', { threadId, userId });
            return true;
        } catch (error) {
            logger.error('Mark as read failed', error);
            throw error;
        }
    }
}

export default new ChatService();
