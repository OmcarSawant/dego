import userRepository from '../repositories/userRepository.js';
import authService from './authService.js';
import logger from '../utils/logger.js';

class UserService {
    /**
     * Get full user profile
     * @param {String} userId
     * @returns {Promise<Object>}
     */
    async getUserProfile(userId) {
        try {
            const user = await userRepository.findById(userId);
            if (!user) throw new Error('User not found');
            return user;
        } catch (error) {
            logger.error('Get user profile failed', error);
            throw error;
        }
    }

    /**
     * Update basic user info
     * @param {String} userId
     * @param {Object} updates
     * @returns {Promise<Object>}
     */
    async updateBasicInfo(userId, updates) {
        try {
            // Filter allowed updates
            if (updates.email) {
                updates.email_verified = false;
                logger.info('User email changed, re-verification required', { userId });
                await authService.sendVerificationEmail(userId, updates.email);
            }

            const result = await userRepository.update(userId, updates);
            logger.info('User basic info updated', { userId });
            return result;
        } catch (error) {
            logger.error('Update basic info failed', error);
            throw error;
        }
    }

    /**
     * Soft delete user account
     * @param {String} userId
     * @returns {Promise<Boolean>}
     */
    async deleteAccount(userId) {
        try {
            const result = await userRepository.delete(userId);
            logger.info('User account soft-deleted', { userId });
            return result;
        } catch (error) {
            logger.error('Delete account failed', error);
            throw error;
        }
    }

    /**
     * Switch user primary role
     * @param {String} userId
     * @param {String} newRole
     * @returns {Promise<Object>}
     */
    async switchRole(userId, newRole) {
        try {
            const user = await userRepository.findById(userId);
            if (!user) throw new Error('User not found');

            // If user doesn't have the role in their roles array, add it
            let roles = user.roles || [];
            if (!roles.includes(newRole)) {
                roles.push(newRole);
            }

            const result = await userRepository.update(userId, {
                primary_role: newRole,
                roles: roles
            });

            logger.info('User role switched', { userId, newRole });
            return result;
        } catch (error) {
            logger.error('Switch role failed', error);
            throw error;
        }
    }

    /**
     * Get account status
     * @param {String} userId
     * @returns {Promise<Object>}
     */
    async getAccountStatus(userId) {
        try {
            const user = await userRepository.findById(userId);
            if (!user) throw new Error('User not found');
            return {
                status: user.accountStatus,
                emailVerified: user.emailVerified,
                role: user.role
            };
        } catch (error) {
            logger.error('Get account status failed', error);
            throw error;
        }
    }
}

export default new UserService();
