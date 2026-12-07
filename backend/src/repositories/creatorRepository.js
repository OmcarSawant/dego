import { supabase } from '../config/database.js';

class CreatorRepository {
    /**
     * Create creator profile
     * @param {Object} profileData
     * @returns {Promise<Object>}
     */
    async createProfile(profileData) {
        const { data, error } = await supabase
            .from('creator_profiles')
            .insert([profileData])
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    /**
     * Update creator profile
     * @param {String} userId
     * @param {Object} updates
     * @returns {Promise<Object>}
     */
    async updateProfile(userId, updates) {
        const { data, error } = await supabase
            .from('creator_profiles')
            .update(updates)
            .eq('user_id', userId)
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    /**
     * Get creator profile by ID
     * @param {String} userId
     * @returns {Promise<Object|null>}
     */
    async getProfile(userId) {
        const { data, error } = await supabase
            .from('creator_profiles')
            .select(`
                id:user_id,
                *,
                social_accounts:creator_socials(*),
                portfolio:creator_portfolio(*),
                analytics:creator_analytics(*)
            `)
            .eq('user_id', userId)
            .single();

        if (error && error.code !== 'PGRST116') throw error; // PGRST116 is "Row not found"
        return data;
    }

    /**
     * Add social account
     * @param {Object} accountData
     * @returns {Promise<Object>}
     */
    async addSocialAccount(accountData) {
        const { data, error } = await supabase
            .from('creator_socials')
            .insert([accountData])
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    /**
     * Update social account
     * @param {String} id
     * @param {Object} updates
     * @returns {Promise<Object>}
     */
    async updateSocialAccount(id, updates) {
        const { data, error } = await supabase
            .from('creator_socials')
            .update(updates)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    /**
     * Delete social account
     * @param {String} id
     * @returns {Promise<Boolean>}
     */
    async deleteSocialAccount(id) {
        const { error } = await supabase
            .from('creator_socials')
            .delete()
            .eq('id', id);

        if (error) throw error;
        return true;
    }

    /**
     * Add portfolio item
     * @param {Object} itemData
     * @returns {Promise<Object>}
     */
    async addPortfolioItem(itemData) {
        const { data, error } = await supabase
            .from('creator_portfolio')
            .insert([itemData])
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    /**
     * Delete portfolio item
     * @param {String} id
     * @returns {Promise<Boolean>}
     */
    async deletePortfolioItem(id) {
        const { error } = await supabase
            .from('creator_portfolio')
            .delete()
            .eq('id', id);

        if (error) throw error;
        return true;
    }

    /**
     * Get wallet balance
     * @param {String} hostUserId
     * @returns {Promise<Object>}
     */
    async getWallet(userId) {
        const { data, error } = await supabase
            .from('creator_wallets')
            .select('*')
            .eq('creator_id', userId)
            .single();

        if (error && error.code !== 'PGRST116') throw error;
        return data || { balance: 0, pending_balance: 0, currency: 'USD' };
    }

    /**
     * Create wallet for new creator
     * @param {String} userId 
     * @returns {Promise<Object>}
     */
    async createWallet(userId) {
        const { data, error } = await supabase
            .from('creator_wallets')
            .insert([{ creator_id: userId }])
            .select()
            .single();

        if (error) throw error;
        return data;
    }
    /**
     * Get social account by ID
     * @param {String} id
     * @returns {Promise<Object|null>}
     */
    async getSocialAccount(id) {
        const { data, error } = await supabase
            .from('creator_socials')
            .select('*')
            .eq('id', id)
            .single();

        if (error && error.code !== 'PGRST116') throw error;
        return data;
    }

    /**
     * Search creators with filters
     * @param {Object} filters
     * @returns {Promise<Array>}
     */
    async search(filters = {}) {
        let query = supabase
            .from('creator_profiles')
            .select(`
                id:user_id,
                *,
                social_accounts:creator_socials(*)
            `);

        if (filters.niche) {
            query = query.eq('niche', filters.niche);
        }

        if (filters.country) {
            query = query.eq('country', filters.country);
        }

        if (filters.verificationStatus) {
            query = query.eq('verification_status', filters.verificationStatus);
        }

        // Handle follower count filtering if present in filters
        // Note: This requires joining with creator_socials and filtering there
        // For simplicity in this step, we filter basic profile fields

        const { data, error } = await query.limit(filters.limit || 20);
        if (error) throw error;
        return data;
    }

    /**
     * Get portfolio item by ID
     * @param {String} id
     * @returns {Promise<Object|null>}
     */
    async getPortfolioItem(id) {
        const { data, error } = await supabase
            .from('creator_portfolio')
            .select('*')
            .eq('id', id)
            .single();

        if (error && error.code !== 'PGRST116') throw error;
        return data;
    }

    /**
     * Delete portfolio item
     * @param {String} id
     */
    async deletePortfolioItem(id) {
        const { error } = await supabase
            .from('creator_portfolio')
            .delete()
            .eq('id', id);

        if (error) throw error;
        return true;
    }
}

export default new CreatorRepository();
