import { supabase, supabaseAdmin } from '../config/database.js';

class BusinessRepository {
    /**
     * Create business profile
     * @param {Object} profileData
     * @returns {Promise<Object>}
     */
    async createProfile(profileData) {
        const { data, error } = await (supabaseAdmin || supabase)
            .from('business_profiles')
            .insert([profileData])
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    /**
     * Update business profile
     * @param {String} userId
     * @param {Object} updates
     * @returns {Promise<Object>}
     */
    async updateProfile(userId, updates) {
        const { data, error } = await (supabaseAdmin || supabase)
            .from('business_profiles')
            .update(updates)
            .eq('user_id', userId)
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    /**
     * Get business profile by ID
     * @param {String} userId
     * @returns {Promise<Object|null>}
     */
    async getProfile(userId) {
        const { data, error } = await (supabaseAdmin || supabase)
            .from('business_profiles')
            .select(`
                *,
                payment_methods:business_payment_methods(*),
                analytics:business_analytics(*)
            `)
            .eq('user_id', userId)
            .single();

        if (error && error.code !== 'PGRST116') throw error;
        return data;
    }

    /**
     * Add payment method
     * @param {Object} methodData
     * @returns {Promise<Object>}
     */
    async addPaymentMethod(methodData) {
        const { data, error } = await supabase
            .from('business_payment_methods')
            .insert([methodData])
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    /**
     * Delete payment method
     * @param {String} id
     * @returns {Promise<Boolean>}
     */
    async deletePaymentMethod(id) {
        const { error } = await supabase
            .from('business_payment_methods')
            .delete()
            .eq('id', id);

        if (error) throw error;
        return true;
    }

    /**
     * Set default payment method
     * @param {String} businessId
     * @param {String} methodId
     * @returns {Promise<void>}
     */
    async setDefaultPaymentMethod(businessId, methodId) {
        // First unset all defaults for this business
        await supabase
            .from('business_payment_methods')
            .update({ is_default: false })
            .eq('business_id', businessId);

        // Set new default
        const { error } = await supabase
            .from('business_payment_methods')
            .update({ is_default: true })
            .eq('id', methodId);

        if (error) throw error;
    }

    /**
     * Save/bookmark a creator
     */
    async saveCreator(businessId, creatorId) {
        const { data, error } = await supabase
            .from('saved_creators')
            .upsert([{ business_id: businessId, creator_id: creatorId }])
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    /**
     * Get saved creators for a business
     */
    async getSavedCreators(businessId) {
        const { data, error } = await supabase
            .from('saved_creators')
            .select(`
                creator_id,
                creator:creator_profiles(*)
            `)
            .eq('business_id', businessId);

        if (error) throw error;
        return data.map(item => item.creator);
    }
}

export default new BusinessRepository();
