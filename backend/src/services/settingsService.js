import settingsRepository from '../repositories/settingsRepository.js';
import userRepository from '../repositories/userRepository.js';
import logger from '../utils/logger.js';
import bcrypt from 'bcryptjs';

class SettingsService {
    /**
     * Get user settings
     * @param {String} userId
     * @returns {Promise<Object>}
     */
    async getSettings(userId) {
        try {
            const settings = await settingsRepository.findByUserId(userId);
            return settings || {
                theme: 'light',
                language: 'en',
                notification_preferences: {}
            };
        } catch (error) {
            logger.error('Get settings failed', error);
            throw error;
        }
    }

    /**
     * Update user settings
     * @param {String} userId
     * @param {Object} updates
     * @returns {Promise<Object>}
     */
    async updateSettings(userId, updates) {
        try {
            const result = await settingsRepository.update(userId, updates);
            logger.info('User settings updated', { userId });
            return result;
        } catch (error) {
            logger.error('Update settings failed', error);
            throw error;
        }
    }

    /**
     * Update notification preferences
     * @param {String} userId
     * @param {Object} preferences
     * @returns {Promise<Object>}
     */
    async updateNotificationPreferences(userId, preferences) {
        try {
            const current = await this.getSettings(userId);
            const newPrefs = { ...current.notification_preferences, ...preferences };
            return await settingsRepository.update(userId, { notification_preferences: newPrefs });
        } catch (error) {
            logger.error('Update notification preferences failed', error);
            throw error;
        }
    }

    /**
     * Get security settings
     * @param {String} userId
     */
    async getSecuritySettings(userId) {
        try {
            const user = await userRepository.findById(userId);
            if (!user) throw new Error('User not found');

            // Find last session
            const { data: session } = await userRepository.findRefreshToken(); // This is a bit simplified

            return {
                has_2fa: false, // Placeholder
                last_login: user.updated_at,
                email_verified: user.email_verified
            };
        } catch (error) {
            logger.error('Get security settings failed', error);
            throw error;
        }
    }

    /**
     * Update password
     */
    async updatePassword(userId, currentPassword, newPassword) {
        try {
            const user = await userRepository.findById(userId);
            if (!user) throw new Error('User not found');

            const isMatch = await bcrypt.compare(currentPassword, user.password_hash);
            if (!isMatch) throw new Error('Invalid current password');

            const salt = await bcrypt.genSalt(10);
            const password_hash = await bcrypt.hash(newPassword, salt);

            await userRepository.update(userId, { password_hash });
            logger.info('User password updated', { userId });
            return true;
        } catch (error) {
            logger.error('Update password failed', error);
            throw error;
        }
    }

    /**
     * Get general preferences
     */
    async getPreferences(userId) {
        try {
            const settings = await this.getSettings(userId);
            return settings.general_preferences || {};
        } catch (error) {
            logger.error('Get preferences failed', error);
            throw error;
        }
    }

    /**
     * Update general preferences
     */
    async updatePreferences(userId, preferences) {
        try {
            const current = await this.getSettings(userId);
            const newPrefs = { ...current.general_preferences, ...preferences };
            return await settingsRepository.update(userId, { general_preferences: newPrefs });
        } catch (error) {
            logger.error('Update preferences failed', error);
            throw error;
        }
    }
}

export default new SettingsService();
