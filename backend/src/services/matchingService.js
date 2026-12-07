import creatorRepository from '../repositories/creatorRepository.js';
import campaignRepository from '../repositories/campaignRepository.js';
import logger from '../utils/logger.js';

class MatchingService {
    /**
     * Find recommended creators for a campaign
     * @param {String} campaignId
     * @returns {Promise<Array>}
     */
    async getRecommendedCreators(campaignId) {
        try {
            const campaign = await campaignRepository.findById(campaignId);
            if (!campaign) throw new Error('Campaign not found');

            // Basic matching based on niche
            // In a real app, this would be a more complex SQL query or ML model
            const creators = await creatorRepository.search({
                niche: campaign.niche,
                limit: 10
            });

            logger.info('Matching creators for campaign', { campaignId, count: creators.length });
            return creators;
        } catch (error) {
            logger.error('Match creators failed', error);
            throw error;
        }
    }

    /**
     * Get recommended campaigns for a creator (FYP)
     * @param {String} creatorId
     * @returns {Promise<Array>}
     */
    async getRecommendedCampaigns(creatorId) {
        try {
            const profile = await creatorRepository.getProfile(creatorId);
            if (!profile) throw new Error('Creator profile not found');

            // Basic matching based on creator's niche
            const campaigns = await campaignRepository.search({
                niche: profile.niche,
                limit: 10
            });

            logger.info('Matching campaigns for creator', { creatorId, count: campaigns.length });
            return campaigns;
        } catch (error) {
            logger.error('Match campaigns failed', error);
            throw error;
        }
    }

    /**
     * General search for creators
     * @param {Object} filters
     * @returns {Promise<Array>}
     */
    async searchCreators(filters) {
        try {
            return await creatorRepository.search(filters);
        } catch (error) {
            logger.error('Search creators failed', error);
            throw error;
        }
    }

    /**
     * Discover businesses for creators
     * @param {Object} filters
     * @returns {Promise<Array>}
     */
    async discoverBusinesses(filters) {
        try {
            // Logic to find businesses, could be simple search or recommendation
            return await campaignRepository.search(filters); // Usually creators search for campaigns
        } catch (error) {
            logger.error('Discover businesses failed', error);
            throw error;
        }
    }

    /**
     * Get search suggestions/autocomplete
     * @param {String} q 
     * @returns {Promise<Array>}
     */
    async getSuggestions(q) {
        try {
            if (!q || q.length < 2) return [];

            // In a real app, this would query global indexes or unique niches/display_names
            // Here we simulate suggestions from creator niches and display names
            const creators = await creatorRepository.search({ q, limit: 5 });

            const suggestions = creators.map(c => c.display_name || c.niche).filter(Boolean);
            return [...new Set(suggestions)]; // Unique values
        } catch (error) {
            logger.error('Get suggestions failed', error);
            throw error;
        }
    }
}

export default new MatchingService();
