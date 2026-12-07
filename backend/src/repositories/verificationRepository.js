import { supabase } from '../config/database.js';

class VerificationRepository {
    /**
     * Create or update KYC verification
     * @param {Object} verificationData
     * @returns {Promise<Object>}
     */
    async upsertKYC(verificationData) {
        const { data, error } = await supabase
            .from('kyc_verifications')
            .upsert([verificationData])
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    /**
     * Get KYC verification by user ID
     * @param {String} userId
     * @returns {Promise<Object|null>}
     */
    async getKYCByUserId(userId) {
        const { data, error } = await supabase
            .from('kyc_verifications')
            .select('*')
            .eq('user_id', userId)
            .single();

        if (error && error.code !== 'PGRST116') throw error;
        return data;
    }

    /**
     * Update social verification status
     * @param {String} socialId
     * @param {Boolean} verified
     * @returns {Promise<Object>}
     */
    async updateSocialVerification(socialId, verified) {
        const { data, error } = await supabase
            .from('creator_socials')
            .update({ verified })
            .eq('id', socialId)
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    /**
     * Update user verification status
     * @param {String} userId
     * @param {String} table - 'creator_profiles' or 'business_profiles'
     * @param {String} status - 'unverified', 'pending', 'verified'
     * @returns {Promise<Object>}
     */
    async updateUserProfileVerification(userId, table, status) {
        const { data, error } = await supabase
            .from(table)
            .update({ verification_status: status })
            .eq('user_id', userId)
            .select()
            .single();

        if (error) throw error;
        return data;
    }
}

export default new VerificationRepository();
