import { supabase, supabaseAdmin } from '../config/database.js';

class AnalyticsRepository {
    /**
     * Record campaign metrics
     * @param {Object} metricsData
     */
    async recordCampaignMetrics(metricsData) {
        const { data, error } = await supabase
            .from('campaign_analytics')
            .upsert([metricsData])
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    /**
     * Get analytics for a specific campaign
     * @param {String} campaignId
     */
    async getCampaignStats(campaignId) {
        const { data, error } = await supabase
            .from('campaign_analytics')
            .select('*')
            .eq('campaign_id', campaignId)
            .single();

        if (error && error.code !== 'PGRST116') throw error;
        return data;
    }

    /**
     * Get creator earnings summary
     * @param {String} creatorId
     */
    async getCreatorEarnings(creatorId) {
        const { data, error } = await supabase
            .from('transactions')
            .select('*')
            .eq('to_user_id', creatorId)
            .eq('type', 'release')
            .eq('status', 'success');

        if (error) throw error;
        return data;
    }

    /**
     * Get creator pending earnings (funded escrows)
     * @param {String} creatorId
     */
    async getCreatorPendingEarnings(creatorId) {
        const { data, error } = await supabase
            .from('escrows')
            .select(`
                amount,
                collaborations!inner(creator_id)
            `)
            .eq('status', 'funded')
            .eq('collaborations.creator_id', creatorId);

        if (error) throw error;
        return data;
    }

    /**
     * Get business spending summary
     * @param {String} businessId
     */
    async getBusinessSpending(businessId) {
        const { data, error } = await (supabaseAdmin || supabase)
            .from('escrows')
            .select(`
                amount, 
                status,
                collaboration:collaborations!inner(business_id)
            `)
            .eq('collaborations.business_id', businessId);

        if (error) throw error;
        return data;
    }

    /**
     * Get earnings for a specific period
     */
    async getEarningsByPeriod(userId, startDate, endDate) {
        const { data, error } = await supabase
            .from('transactions')
            .select('amount')
            .eq('to_user_id', userId)
            .eq('type', 'release')
            .eq('status', 'success')
            .gte('created_at', startDate.toISOString())
            .lte('created_at', endDate.toISOString());

        if (error) throw error;
        return data.reduce((sum, t) => sum + t.amount, 0);
    }

    /**
     * Get business ROI metrics
     */
    async getBusinessROI(businessId) {
        const { data, error } = await supabase
            .from('business_analytics')
            .select('avg_roi, total_spend')
            .eq('business_id', businessId)
            .single();

        if (error && error.code !== 'PGRST116') throw error;
        return data || { avg_roi: 0, total_spend: 0 };
    }

    /**
     * Log an audit event
     * @param {Object} eventData
     */
    async logEvent(eventData) {
        const { error } = await supabase
            .from('audit_logs')
            .insert([eventData]);

        if (error) throw error;
    }
    /**
     * Get platform-wide statistics for admin
     */
    async getPlatformStats() {
        const stats = {
            totalUsers: 0,
            totalCreators: 0,
            totalBusinesses: 0,
            totalCampaigns: 0,
            totalTransactions: 0,
            totalRevenue: 0
        };

        const { count: usersCount } = await supabase.from('users').select('*', { count: 'exact', head: true });
        const { count: creatorsCount } = await supabase.from('creator_profiles').select('*', { count: 'exact', head: true });
        const { count: businessesCount } = await supabase.from('business_profiles').select('*', { count: 'exact', head: true });
        const { count: campaignsCount } = await supabase.from('campaigns').select('*', { count: 'exact', head: true });
        const { count: transactionsCount } = await supabase.from('transactions').select('*', { count: 'exact', head: true });

        // Sum total revenue from transactions where type is 'release' maybe? Or platform fees.
        // For now, let's just return counts.

        stats.totalUsers = usersCount || 0;
        stats.totalCreators = creatorsCount || 0;
        stats.totalBusinesses = businessesCount || 0;
        stats.totalCampaigns = campaignsCount || 0;
        stats.totalTransactions = transactionsCount || 0;

        return stats;
    }
}

export default new AnalyticsRepository();
