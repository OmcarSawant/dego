import supportRepository from '../repositories/supportRepository.js';
import logger from '../utils/logger.js';

class SupportService {
    /**
     * Create a support ticket
     * @param {String} userId
     * @param {Object} ticketData
     * @returns {Promise<Object>}
     */
    async createTicket(userId, ticketData) {
        try {
            const ticket = await supportRepository.create({
                user_id: userId,
                ...ticketData
            });
            logger.info('Support ticket created', { userId, ticketId: ticket.id });
            return ticket;
        } catch (error) {
            logger.error('Create support ticket failed', error);
            throw error;
        }
    }

    /**
     * Get ticket details
     * @param {String} userId
     * @param {String} ticketId
     * @returns {Promise<Object>}
     */
    async getTicket(userId, ticketId) {
        try {
            const ticket = await supportRepository.findById(ticketId);
            if (!ticket) throw new Error('Ticket not found');

            // Verify ownership
            if (ticket.user_id !== userId) {
                throw new Error('Access denied');
            }

            return ticket;
        } catch (error) {
            logger.error('Get support ticket failed', error);
            throw error;
        }
    }

    /**
     * List user tickets
     * @param {String} userId
     * @returns {Promise<Array>}
     */
    async listTickets(userId) {
        try {
            return await supportRepository.findByUser(userId);
        } catch (error) {
            logger.error('List support tickets failed', error);
            throw error;
        }
    }
}

export default new SupportService();
