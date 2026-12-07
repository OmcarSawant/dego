import moderationRepository from '../repositories/moderationRepository.js';
import logger from '../utils/logger.js';

class ModerationService {
    /**
     * Report content (campaign, message, etc.)
     */
    async reportContent(reporterId, contentType, contentId, reason) {
        try {
            const report = await moderationRepository.createReport({
                reporter_id: reporterId,
                reported_user_id: contentId, // In real app, look up owner of content
                reason: `[${contentType}] ${reason}`,
                status: 'open'
            });

            logger.info('Content reported', { reporterId, contentType, contentId });
            return report;
        } catch (error) {
            logger.error('Report content failed', error);
            throw error;
        }
    }

    /**
     * Report a user directly
     */
    async reportUser(reporterId, reportedUserId, reason) {
        try {
            const report = await moderationRepository.createReport({
                reporter_id: reporterId,
                reported_user_id: reportedUserId,
                reason,
                status: 'open'
            });

            logger.info('User reported', { reporterId, reportedUserId });
            return report;
        } catch (error) {
            logger.error('Report user failed', error);
            throw error;
        }
    }

    /**
     * Get user's reports
     */
    async getMyReports(userId) {
        try {
            return await moderationRepository.findByReporterId(userId);
        } catch (error) {
            logger.error('Get my reports failed', error);
            throw error;
        }
    }
}

export default new ModerationService();
