import express from 'express';
import { authenticate, optionalAuth } from '../middleware/auth.js';
import { successResponse } from '../utils/helpers.js';

// Import service
import matchingService from '../services/matchingService.js';
import campaignService from '../services/campaignService.js';

const router = express.Router();

// =====================================================
// DISCOVERY & SEARCH ROUTES
// =====================================================

/**
 * @route   GET /api/search/global
 * @desc    Global search for creators and campaigns
 * @access  Public
 */
router.get('/global', optionalAuth, async (req, res, next) => {
    try {
        const { q, niche } = req.query;

        // Search creators
        const creators = await matchingService.searchCreators({ niche, q });

        // Search campaigns
        const campaigns = await campaignService.searchCampaigns({ niche, q });

        res.json(
            successResponse({
                creators,
                campaigns
            }, 'Search results retrieved')
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/search/recommendations/creators
 * @desc    Get recommended creators for a campaign
 * @access  Private (Business only)
 */
router.get('/recommendations/creators', authenticate, async (req, res, next) => {
    try {
        const { campaignId } = req.query;
        const result = await matchingService.getRecommendedCreators(campaignId);
        res.json(successResponse(result, 'Recommended creators retrieved'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/search/filters
 * @desc    Get available search filters
 * @access  Public
 */
router.get('/filters', async (req, res, next) => {
    try {
        res.json(
            successResponse({
                niches: ['tech', 'fashion', 'food', 'travel', 'fitness', 'gaming', 'beauty'],
                platforms: ['instagram', 'youtube', 'tiktok', 'twitter'],
                budgetRanges: [
                    { min: 0, max: 1000 },
                    { min: 1000, max: 5000 },
                    { min: 5000, max: 10000 },
                    { min: 10000, max: null }
                ]
            }, 'Filters retrieved')
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/search/suggestions
 * @desc    Get search suggestions/autocomplete
 * @access  Public
 */
router.get('/suggestions', async (req, res, next) => {
    try {
        const { q } = req.query;
        const suggestions = await matchingService.getSuggestions(q);
        res.json(successResponse({ suggestions }, 'Suggestions retrieved'));
    } catch (error) {
        next(error);
    }
});

export default router;
