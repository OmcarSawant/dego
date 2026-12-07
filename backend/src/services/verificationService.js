import verificationRepository from '../repositories/verificationRepository.js';
import logger from '../utils/logger.js';
import { USER_ROLES } from '../config/constants.js';

class VerificationService {
    /**
     * Submit KYC verification
     * @param {String} userId
     * @param {String} role
     * @param {Object} kycData
     * @returns {Promise<Object>}
     */
    async submitKYC(userId, role, kycData) {
        try {
            const verification = await verificationRepository.upsertKYC({
                user_id: userId,
                ...kycData,
                status: 'pending'
            });

            // Update profile verification status to pending
            const profileTable = role === USER_ROLES.CREATOR ? 'creator_profiles' : 'business_profiles';
            await verificationRepository.updateUserProfileVerification(userId, profileTable, 'pending');

            logger.info('KYC submitted', { userId, role });
            return verification;
        } catch (error) {
            logger.error('Submit KYC failed', error);
            throw error;
        }
    }

    /**
     * Get verification status
     * @param {String} userId
     * @returns {Promise<Object>}
     */
    async getVerificationStatus(userId) {
        try {
            const kyc = await verificationRepository.getKYCByUserId(userId);
            return kyc || { status: 'unverified' };
        } catch (error) {
            logger.error('Get verification status failed', error);
            throw error;
        }
    }

    /**
     * Verify social account
     * @param {String} userId
     * @param {String} socialId
     * @returns {Promise<Object>}
     */
    async verifySocialAccount(userId, socialId) {
        try {
            // Simulated platform API check (e.g., verifying access token or profile match)
            const simulationSuccess = Math.random() > 0.05; // 95% success rate for simulation

            if (!simulationSuccess) {
                throw new Error('Platform validation failed: Account match not confirmed');
            }

            const result = await verificationRepository.updateSocialVerification(socialId, true);

            logger.info('Social account verified via simulation', { userId, socialId });
            return result;
        } catch (error) {
            logger.error('Verify social account failed', error);
            throw error;
        }
    }
}

export default new VerificationService();
