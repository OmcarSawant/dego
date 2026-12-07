import { supabase, supabaseAdmin } from '../config/database.js';

class CampaignRepository {
    /**
     * Create new campaign
     * @param {Object} campaignData
     * @returns {Promise<Object>}
     */
    async create(campaignData) {
        const { data, error } = await (supabaseAdmin || supabase)
            .from('campaigns')
            .insert([campaignData])
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    /**
     * Update campaign
     * @param {String} id
     * @param {Object} updates
     * @returns {Promise<Object>}
     */
    async update(id, updates) {
        const { data, error } = await supabase
            .from('campaigns')
            .update(updates)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    /**
     * Delete campaign (soft delete)
     * @param {String} id
     * @returns {Promise<Boolean>}
     */
    async delete(id) {
        const { error } = await supabase
            .from('campaigns')
            .update({ status: 'paused' }) // Soft delete by marking as paused or a dedicated deleted status
            .eq('id', id);

        if (error) throw error;
        return true;
    }

    /**
     * Get campaign by ID
     * @param {String} id
     * @returns {Promise<Object|null>}
     */
    async findById(id) {
        // Use supabaseAdmin to bypass RLS — findById is used cross-role
        // (e.g. creators viewing/applying to campaigns owned by businesses)
        const client = supabaseAdmin || supabase;
        const { data, error } = await client
            .from('campaigns')
            .select(`
                *,
                business:business_profiles(*),
                applications:campaign_applications(
                    *,
                    creator:creator_profiles(*)
                ),
                collaborations:collaborations(
                    *,
                    creator:creator_profiles(*)
                )
            `)
            .eq('id', id)
            .single();

        if (error && error.code !== 'PGRST116') throw error;
        return data;
    }

    /**
     * Find campaigns by business ID
     * @param {String} businessId
     * @returns {Promise<Array>}
     */
    async findByBusinessId(businessId) {
        const { data, error } = await (supabaseAdmin || supabase)
            .from('campaigns')
            .select('*')
            .eq('business_id', businessId)
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data;
    }

    /**
     * Search campaigns for creators
     * @param {Object} filters
     * @returns {Promise<Array>}
     */
    async search(filters = {}) {
        // Use supabaseAdmin to bypass RLS — creators need to read campaigns
        // owned by businesses. The regular client is scoped to the creator's
        // own rows by RLS policies, so live campaigns from other users are hidden.
        const client = supabaseAdmin || supabase;
        let query = client
            .from('campaigns')
            .select(`
                *,
                business:business_profiles(company_name, logo_url)
            `);

        // Apply status filter: default to 'live' for public/creators, but allow override
        const status = filters.status || 'live';
        if (status !== 'all') {
            query = query.eq('status', status);
        }

        if (filters.niche) {
            query = query.eq('niche', filters.niche);
        }

        if (filters.minBudget) {
            query = query.gte('budget_min', filters.minBudget);
        }

        query = query.order('created_at', { ascending: false });

        const { data, error } = await query;
        if (error) throw error;
        return data;
    }

    /**
     * Create application
     * @param {Object} applicationData
     * @returns {Promise<Object>}
     */
    async apply(applicationData) {
        const { data, error } = await (supabaseAdmin || supabase)
            .from('campaign_applications')
            .insert([applicationData])
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    /**
     * Update application status
     * @param {String} id
     * @param {String} status
     * @returns {Promise<Object>}
     */
    async updateApplicationStatus(id, status) {
        const client = supabaseAdmin || supabase;
        const { data, error } = await client
            .from('campaign_applications')
            .update({ status })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    /**
     * Get applications for a campaign
     * @param {String} campaignId
     * @returns {Promise<Array>}
     */
    async getApplicationsByCampaign(campaignId) {
        const client = supabaseAdmin || supabase;
        const { data, error } = await client
            .from('campaign_applications')
            .select(`
                *,
                creator:creator_profiles(*)
            `)
            .eq('campaign_id', campaignId);

        if (error) throw error;
        return data;
    }

    /**
     * Get applications by creator
     * @param {String} creatorId
     * @returns {Promise<Array>}
     */
    async getApplicationsByCreator(creatorId) {
        const client = supabaseAdmin || supabase;
        const { data, error } = await client
            .from('campaign_applications')
            .select(`
                *,
                campaign:campaigns(*)
            `)
            .eq('creator_id', creatorId);

        if (error) throw error;
        return data;
    }
    /**
     * Find application by ID
     * @param {String} id
     * @returns {Promise<Object|null>}
     */
    async findApplicationById(id) {
        const client = supabaseAdmin || supabase;
        const { data, error } = await client
            .from('campaign_applications')
            .select(`
                *,
                campaign:campaigns(*)
            `)
            .eq('id', id)
            .single();

        if (error && error.code !== 'PGRST116') throw error;
        return data;
    }

    /**
     * Find multiple applications by IDs
     * @param {Array<String>} ids
     * @returns {Promise<Array>}
     */
    async findApplicationsByIds(ids) {
        if (!ids || ids.length === 0) return [];
        const { data, error } = await supabase
            .from('campaign_applications')
            .select('id, status')
            .in('id', ids);

        if (error) throw error;
        return data;
    }

    /**
     * Save campaign for creator
     */
    async saveCampaign(creatorId, campaignId) {
        const { data, error } = await supabase
            .from('saved_campaigns')
            .upsert({ creator_id: creatorId, campaign_id: campaignId })
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    /**
     * Hide campaign for creator
     */
    async hideCampaign(creatorId, campaignId) {
        const { data, error } = await supabase
            .from('hidden_campaigns')
            .upsert({ creator_id: creatorId, campaign_id: campaignId })
            .select()
            .single();

        if (error) throw error;
        return data;
    }
}

export default new CampaignRepository();
