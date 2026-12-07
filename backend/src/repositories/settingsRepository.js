import { supabase } from '../config/database.js';

class SettingsRepository {
    /**
     * Get user settings
     * @param {String} userId
     * @returns {Promise<Object|null>}
     */
    async findByUserId(userId) {
        const { data, error } = await supabase
            .from('user_settings')
            .select('*')
            .eq('user_id', userId)
            .single();

        if (error && error.code !== 'PGRST116') throw error;
        return data;
    }

    /**
     * Update user settings
     * @param {String} userId
     * @param {Object} updates
     * @returns {Promise<Object>}
     */
    async update(userId, updates) {
        const { data, error } = await supabase
            .from('user_settings')
            .upsert({ user_id: userId, ...updates })
            .select()
            .single();

        if (error) throw error;
        return data;
    }
}

export default new SettingsRepository();
