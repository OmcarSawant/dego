import analyticsRepository from '../repositories/analyticsRepository.js';
import campaignRepository from '../repositories/campaignRepository.js';
import collaborationRepository from '../repositories/collaborationRepository.js';
import logger from '../utils/logger.js';

class AnalyticsService {
    /**
     * Get business dashboard data
     * @param {String} businessId
     */
    async getBusinessDashboard(businessId) {
        try {
            const spending = await analyticsRepository.getBusinessSpending(businessId);
            const campaigns = await campaignRepository.findByBusinessId(businessId);

            // Calculate totals
            const totalSpent = spending
                .filter(s => s.status === 'released')
                .reduce((sum, s) => sum + s.amount, 0);

            const activeEscrow = spending
                .filter(s => s.status === 'funded')
                .reduce((sum, s) => sum + s.amount, 0);

            const activeCampaigns = campaigns.filter(c => c.status === 'live' || c.status === 'active').length;

            return {
                totalSpent,
                activeEscrow,
                campaignCount: activeCampaigns,
                totalCampaigns: campaigns.length
            };
        } catch (error) {
            logger.error('Get business dashboard failed', error);
            throw error;
        }
    }

    /**
     * Get creator dashboard data
     * @param {String} creatorId
     */
    async getCreatorDashboard(creatorId) {
        try {
            const earnings = await analyticsRepository.getCreatorEarnings(creatorId);
            const pending = await analyticsRepository.getCreatorPendingEarnings(creatorId);

            const totalEarned = earnings.reduce((sum, e) => sum + e.amount, 0);
            const pendingEarnings = pending.reduce((sum, p) => sum + p.amount, 0);

            return {
                totalEarned,
                pendingEarnings,
                collaborationCount: earnings.length + pending.length
            };
        } catch (error) {
            logger.error('Get creator dashboard failed', error);
            throw error;
        }
    }

    /**
     * Get earnings breakdown for a creator
     */
    async getEarningsBreakdown(creatorId) {
        try {
            const now = new Date();
            const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
            const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
            const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

            const thisMonth = await analyticsRepository.getEarningsByPeriod(creatorId, startOfMonth, now);
            const lastMonth = await analyticsRepository.getEarningsByPeriod(creatorId, startOfLastMonth, endOfLastMonth);
            const total = await this.getCreatorDashboard(creatorId);

            return {
                total: total.totalEarned,
                thisMonth,
                lastMonth
            };
        } catch (error) {
            logger.error('Get earnings breakdown failed', error);
            throw error;
        }
    }

    /**
     * Get business ROI
     */
    async getBusinessROI(businessId) {
        try {
            return await analyticsRepository.getBusinessROI(businessId);
        } catch (error) {
            logger.error('Get business ROI failed', error);
            throw error;
        }
    }

    /**
     * Get detailed campaign performance
     * @param {String} campaignId
     */
    async getCampaignPerformance(campaignId) {
        try {
            return await analyticsRepository.getCampaignStats(campaignId);
        } catch (error) {
            logger.error('Get campaign performance failed', error);
            throw error;
        }
    }

    /**
     * Get creator performance metrics for a business
     */
    async getCreatorPerformanceForBusiness(businessId) {
        try {
            const collabs = await collaborationRepository.findByBusiness(businessId);
            const byCreator = new Map();

            for (const c of collabs || []) {
                const creatorId = c.creator_id || c.creator?.user_id || c.creator?.id;
                if (!creatorId) continue;

                const existing = byCreator.get(creatorId) || {
                    creatorId,
                    name: c.creator?.display_name || c.creator?.name || 'Creator',
                    niche: c.creator?.niche || null,
                    avatarUrl: c.creator?.avatar_url || null,
                    collaborations: 0,
                    completed: 0,
                    active: 0,
                    totalSpend: 0,
                };

                existing.collaborations += 1;
                if (c.status === 'completed') existing.completed += 1;
                if (['active', 'submitted', 'revision'].includes(c.status)) existing.active += 1;
                existing.totalSpend += Number(c.agreed_budget || c.budget || 0);
                byCreator.set(creatorId, existing);
            }

            return Array.from(byCreator.values()).sort((a, b) => b.totalSpend - a.totalSpend);
        } catch (error) {
            logger.error('Get creator performance for business failed', error);
            throw error;
        }
    }

    /**
     * Get detailed analytics for business
     */
    async getDetailedBusinessAnalytics(businessId) {
        try {
            const dashboard = await this.getBusinessDashboard(businessId);
            const roi = await this.getBusinessROI(businessId);
            const topPerformers = await this.getCreatorPerformanceForBusiness(businessId);

            return {
                ...dashboard,
                avgROI: roi.avg_roi || 0,
                monthlySpending: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, dashboard.totalSpent || 0],
                topPerformers: topPerformers.slice(0, 5)
            };
        } catch (error) {
            logger.error('Get detailed business analytics failed', error);
            throw error;
        }
    }
}

export default new AnalyticsService();
