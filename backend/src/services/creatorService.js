import creatorRepository from '../repositories/creatorRepository.js';
import userRepository from '../repositories/userRepository.js';
import logger from '../utils/logger.js';

class CreatorService {
    /**
     * Get creator profile
     * @param {String} userId
     * @returns {Promise<Object>}
     */
    async getProfile(userId) {
        try {
            const profile = await creatorRepository.getProfile(userId);
            if (!profile) {
                // Return basic user info if profile incomplete
                const user = await userRepository.findById(userId);
                return {
                    userId: user.id,
                    email: user.email,
                    displayName: null,
                    isComplete: false
                };
            }
            return { ...profile, isComplete: true };
        } catch (error) {
            logger.error('Get creator profile failed', error);
            throw error;
        }
    }

    /**
     * Create or update profile
     * @param {String} userId
     * @param {Object} profileData
     * @returns {Promise<Object>}
     */
    async updateProfile(userId, profileData) {
        try {
            const existing = await creatorRepository.getProfile(userId);

            let result;
            if (existing) {
                result = await creatorRepository.updateProfile(userId, profileData);
            } else {
                result = await creatorRepository.createProfile({
                    user_id: userId,
                    ...profileData
                });
                // Initialize wallet if new profile
                await creatorRepository.createWallet(userId);
            }

            logger.info('Creator profile updated', { userId });
            return result;
        } catch (error) {
            logger.error('Update creator profile failed', error);
            throw error;
        }
    }

    /**
     * Add social link
     * @param {String} userId
     * @param {Object} socialData
     * @returns {Promise<Object>}
     */
    async addSocialLink(userId, socialData) {
        try {
            // Ensure profile exists
            const profile = await this.getProfile(userId);
            if (!profile.isComplete) {
                throw new Error('Please complete your profile first');
            }

            const result = await creatorRepository.addSocialAccount({
                creator_id: userId,
                ...socialData
            });

            logger.info('Social link added', { userId, platform: socialData.platform });
            return result;
        } catch (error) {
            logger.error('Add social link failed', error);
            throw error;
        }
    }

    /**
     * Remove social link
     * @param {String} userId
     * @param {String} socialId
     * @returns {Promise<Boolean>}
     */
    async removeSocialLink(userId, socialId) {
        try {
            // Verify ownership
            const account = await creatorRepository.getSocialAccount(socialId);
            if (!account || account.creator_id !== userId) {
                throw new Error('Social account not found or access denied');
            }

            await creatorRepository.deleteSocialAccount(socialId);
            return true;
        } catch (error) {
            logger.error('Remove social link failed', error);
            throw error;
        }
    }

    /**
     * Add portfolio item
     * @param {String} userId
     * @param {Object} itemData
     * @returns {Promise<Object>}
     */
    async addPortfolioItem(userId, itemData) {
        try {
            const result = await creatorRepository.addPortfolioItem({
                creator_id: userId,
                ...itemData
            });
            return result;
        } catch (error) {
            logger.error('Add portfolio item failed', error);
            throw error;
        }
    }

    /**
     * Delete portfolio item
     * @param {String} userId
     * @param {String} itemId
     * @returns {Promise<Boolean>}
     */
    async deletePortfolioItem(userId, itemId) {
        try {
            // Verify ownership
            const item = await creatorRepository.getPortfolioItem(itemId);
            if (!item || item.creator_id !== userId) {
                throw new Error('Portfolio item not found or access denied');
            }

            await creatorRepository.deletePortfolioItem(itemId);
            return true;
        } catch (error) {
            logger.error('Delete portfolio item failed', error);
            throw error;
        }
    }

    /**
     * Get wallet details
     * @param {String} userId
     * @returns {Promise<Object>}
     */
    async getWallet(userId) {
        try {
            return await creatorRepository.getWallet(userId);
        } catch (error) {
            logger.error('Get wallet failed', error);
            throw error;
        }
    }
}

export default new CreatorService();
