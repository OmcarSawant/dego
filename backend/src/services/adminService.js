import userRepository from '../repositories/userRepository.js';
import moderationRepository from '../repositories/moderationRepository.js';
import paymentRepository from '../repositories/paymentRepository.js';
import verificationRepository from '../repositories/verificationRepository.js';
import analyticsRepository from '../repositories/analyticsRepository.js';
import logger from '../utils/logger.js';

class AdminService {
    /**
     * Get all reports
     */
    async getReports(offset, limit, status) {
        try {
            return await moderationRepository.findAll(offset, limit, status);
        } catch (error) {
            logger.error('Admin get reports failed', error);
            throw error;
        }
    }

    /**
     * Resolve a report
     */
    async resolveReport(reportId, action, notes) {
        try {
            const report = await moderationRepository.findById(reportId);
            if (!report) throw new Error('Report not found');

            // Update report status
            const result = await moderationRepository.updateStatus(reportId, 'resolved', notes);

            // Take action if needed
            if (action === 'suspend_user') {
                await userRepository.update(report.reported_user_id, { status: 'suspended' });
            }

            logger.info('Report resolved', { reportId, action });
            return result;
        } catch (error) {
            logger.error('Resolve report failed', error);
            throw error;
        }
    }

    /**
     * Approve or reject verification
     */
    async handleVerification(verificationId, approved) {
        try {
            const status = approved ? 'approved' : 'rejected';
            const result = await verificationRepository.updateStatus(verificationId, status);

            // Update profile verification status
            if (approved) {
                const profile_id = result.user_id; // Usually same as user_id or join repo
                // Update creator or business profile based on role
                const user = await userRepository.findById(result.user_id);
                if (user.role === 'creator') {
                    // Update creator_profiles
                } else if (user.role === 'business') {
                    // Update business_profiles
                }
            }

            logger.info('Verification handled', { verificationId, approved });
            return result;
        } catch (error) {
            logger.error('Handle verification failed', error);
            throw error;
        }
    }

    /**
     * Get all transactions
     */
    async getTransactions(offset, limit) {
        try {
            return await paymentRepository.findAll(offset, limit);
        } catch (error) {
            logger.error('Admin get transactions failed', error);
            throw error;
        }
    }

    /**
     * Get platform stats
     */
    async getPlatformStats() {
        try {
            return await analyticsRepository.getPlatformStats();
        } catch (error) {
            logger.error('Admin get platform stats failed', error);
            throw error;
        }
    }
}

export default new AdminService();
