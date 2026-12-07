import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { requireCreator } from '../middleware/rbac.js';
import { successResponse, paginatedResponse, getPaginationParams } from '../utils/helpers.js';

const router = express.Router();

// Import services
import creatorService from '../services/creatorService.js';
import campaignService from '../services/campaignService.js';
import collaborationService from '../services/collaborationService.js';
import analyticsService from '../services/analyticsService.js';
import matchingService from '../services/matchingService.js';
import paymentService from '../services/paymentService.js';

// =====================================================
// PUBLIC CREATOR ROUTES
// =====================================================

/**
 * @route   GET /api/creator/profile/:id
 * @desc    Get creator profile by ID (Public/Discovery)
 * @access  Public
 */
router.get('/profile/:id', async (req, res, next) => {
    try {
        const { id } = req.params;
        console.log(`[CreatorRoute] Fetching public profile for ID: ${id}`);
        const result = await creatorService.getProfile(id);
        res.json(successResponse(result, 'Creator profile retrieved'));
    } catch (error) {
        console.error(`[CreatorRoute] Fetch public profile error: ${error.message}`);
        next(error);
    }
});

// =====================================================
// PROTECTED CREATOR ROUTES (Requires Creator Role)
// =====================================================

// Apply authentication and creator role check to all routes below
router.use(authenticate, requireCreator);

/**
 * @route   GET /api/creator/profile
 * @desc    Get current creator profile
 * @access  Private (Creator only)
 */
router.get('/profile', async (req, res, next) => {
    try {
        console.log(`[CreatorRoute] Fetching profile for user: ${req.user.userId}`);
        const result = await creatorService.getProfile(req.user.userId);
        res.json(successResponse(result, 'Creator profile retrieved'));
    } catch (error) {
        console.error(`[CreatorRoute] Fetch profile error: ${error.message}`);
        next(error);
    }
});

/**
 * @route   PATCH /api/creator/profile/edit
 * @desc    Edit creator profile
 * @access  Private (Creator only)
 */
router.patch('/profile/edit', async (req, res, next) => {
    try {
        console.log(`[CreatorRoute] Updating profile for user: ${req.user.userId}`);
        console.log(`[CreatorRoute] Request Body:`, JSON.stringify(req.body, null, 2));

        const result = await creatorService.updateProfile(req.user.userId, req.body);
        res.json(successResponse(result, 'Profile updated'));
    } catch (error) {
        console.error(`[CreatorRoute] Update profile error:`, error);
        next(error);
    }
});

import upload from '../middleware/upload.js';

/**
 * @route   POST /api/creator/profile/upload-avatar
 * @desc    Upload avatar
 * @access  Private (Creator only)
 */
router.post('/profile/upload-avatar', upload.single('image'), async (req, res, next) => {
    try {
        const avatarUrl = `/uploads/${req.file.filename}`;
        await creatorService.updateProfile(req.user.userId, { avatar_url: avatarUrl });

        res.json(successResponse({ avatarUrl }, 'Avatar uploaded'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/creator/profile/upload-cover
 * @desc    Upload cover image
 * @access  Private (Creator only)
 */
router.post('/profile/upload-cover', upload.single('image'), async (req, res, next) => {
    try {
        const coverUrl = `/uploads/${req.file.filename}`;
        await creatorService.updateProfile(req.user.userId, { cover_url: coverUrl });

        res.json(successResponse({ coverUrl }, 'Cover uploaded'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/creator/profile/portfolio
 * @desc    Get portfolio items
 * @access  Private (Creator only)
 */
router.get('/profile/portfolio', async (req, res, next) => {
    try {
        const profile = await creatorService.getProfile(req.user.userId);
        res.json(successResponse(profile.portfolio || [], 'Portfolio retrieved'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/creator/profile/portfolio
 * @desc    Add portfolio item
 * @access  Private (Creator only)
 */
router.post('/profile/portfolio', async (req, res, next) => {
    try {
        const result = await creatorService.addPortfolioItem(req.user.userId, req.body);
        res.json(successResponse(result, 'Portfolio item added'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   DELETE /api/creator/profile/portfolio/:id
 * @desc    Delete portfolio item
 * @access  Private (Creator only)
 */
router.delete('/profile/portfolio/:id', async (req, res, next) => {
    try {
        await creatorService.deletePortfolioItem(req.user.userId, req.params.id);
        res.json(successResponse(null, 'Portfolio item deleted'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/creator/profile/social-links
 * @desc    Get social accounts
 * @access  Private (Creator only)
 */
router.get('/profile/social-links', async (req, res, next) => {
    try {
        const profile = await creatorService.getProfile(req.user.userId);
        res.json(successResponse(profile.social_accounts || [], 'Social accounts retrieved'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/creator/profile/social-links
 * @desc    Add social account
 * @access  Private (Creator only)
 */
router.post('/profile/social-links', async (req, res, next) => {
    try {
        const result = await creatorService.addSocialLink(req.user.userId, req.body);
        res.json(successResponse(result, 'Social account added'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   DELETE /api/creator/profile/social-links/:id
 * @desc    Remove social account
 * @access  Private (Creator only)
 */
router.delete('/profile/social-links/:id', async (req, res, next) => {
    try {
        await creatorService.removeSocialLink(req.user.userId, req.params.id);
        res.json(successResponse(null, 'Social account removed'));
    } catch (error) {
        next(error);
    }
});

// =====================================================
// CREATOR FEED ROUTES
// =====================================================

/**
 * @route   GET /api/creator/feed/fyp
 * @desc    Get personalized campaign feed (For You Page)
 * @access  Private (Creator only)
 */
router.get('/feed/fyp', async (req, res, next) => {
    try {
        console.log(`[CreatorRoute] Fetching FYP feed for user: ${req.user.userId}`);
        const filters = req.query; // niche, minBudget, etc.
        const result = await campaignService.searchCampaigns(filters);
        console.log(`[CreatorRoute] FYP feed fetched, count: ${result.length}`);
        res.json(successResponse(result, 'Campaign feed retrieved'));
    } catch (error) {
        console.error(`[CreatorRoute] FYP feed error: ${error.message}`);
        next(error);
    }
});

/**
 * @route   GET /api/creator/feed/discover-businesses
 * @desc    Discover businesses
 * @access  Private (Creator only)
 */
router.get('/feed/discover-businesses', async (req, res, next) => {
    try {
        const { page, limit, offset } = getPaginationParams(req);
        const { industry, niche } = req.query;

        const results = await matchingService.discoverBusinesses({
            industry,
            niche,
            limit
        });

        res.json(
            paginatedResponse(results, page, limit, results.length)
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/creator/feed/save-campaign
 * @desc    Save/bookmark campaign
 * @access  Private (Creator only)
 */
router.post('/feed/save-campaign', async (req, res, next) => {
    try {
        const { campaignId } = req.body;
        const result = await campaignService.saveCampaign(req.user.userId, campaignId);
        res.json(
            successResponse(result, 'Campaign saved')
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/creator/feed/hide-campaign
 * @desc    Hide campaign from feed
 * @access  Private (Creator only)
 */
router.post('/feed/hide-campaign', async (req, res, next) => {
    try {
        const { campaignId } = req.body;
        const result = await campaignService.hideCampaign(req.user.userId, campaignId);
        res.json(
            successResponse(result, 'Campaign hidden')
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/creator/feed/filters
 * @desc    Get feed filters
 * @access  Private (Creator only)
 */
router.get('/feed/filters', async (req, res, next) => {
    try {
        res.json(
            successResponse({
                niches: [],
                budgetRanges: [],
                platforms: []
            }, 'Filters retrieved')
        );
    } catch (error) {
        next(error);
    }
});

// =====================================================
// CREATOR CAMPAIGNS ROUTES
// =====================================================

/**
 * @route   GET /api/creator/campaigns/applied
 * @desc    Get campaigns creator has applied to
 * @access  Private (Creator only)
 */
router.get('/campaigns/applied', async (req, res, next) => {
    try {
        const applications = await campaignService.getCreatorApplications(req.user.userId);
        res.json(
            successResponse(applications, 'Applied campaigns retrieved')
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/creator/campaigns/invited
 * @desc    Get campaign invitations
 * @access  Private (Creator only)
 */
router.get('/campaigns/invited', async (req, res, next) => {
    try {
        const applications = await campaignService.getCreatorApplications(req.user.userId);
        const invited = applications.filter(app => app.status === 'invited');
        res.json(
            successResponse(invited, 'Campaign invitations retrieved')
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/creator/campaigns/reject-invite/:campaignId
 * @desc    Reject a campaign invitation
 * @access  Private (Creator only)
 */
router.post('/campaigns/reject-invite/:campaignId', async (req, res, next) => {
    try {
        const { campaignId } = req.params;
        const result = await campaignService.rejectInvitation(req.user.userId, campaignId);
        res.json(
            successResponse(result, 'Invitation rejected')
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/creator/campaigns/contracts
 * @desc    Get all creator contracts
 * @access  Private (Creator only)
 */
router.get('/campaigns/contracts', async (req, res, next) => {
    try {
        const result = await collaborationService.getContracts(req.user.userId);
        res.json(
            successResponse(result, 'Contracts retrieved')
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/creator/campaigns/contracts/:id
 * @desc    Get contract details
 * @access  Private (Creator only)
 */
router.get('/campaigns/contracts/:id', async (req, res, next) => {
    try {
        const { id } = req.params;
        const result = await collaborationService.getContract(id);
        res.json(
            successResponse(result, 'Contract details retrieved')
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/creator/campaigns/apply/:campaignId
 * @desc    Apply to campaign
 * @access  Private (Creator only)
 */
router.post('/campaigns/apply/:campaignId', async (req, res, next) => {
    try {
        const { campaignId } = req.params;
        const result = await campaignService.applyToCampaign(req.user.userId, campaignId, req.body);
        res.status(201).json(successResponse(result, 'Application submitted'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/creator/campaigns/accept-invite/:campaignId
 * @desc    Accept campaign invitation
 * @access  Private (Creator only)
 */
router.post('/campaigns/accept-invite/:campaignId', async (req, res, next) => {
    try {
        const { campaignId } = req.params;
        const result = await campaignService.acceptInvitation(req.user.userId, campaignId);
        res.json(
            successResponse(result, 'Invitation accepted')
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/creator/campaigns/application-statuses
 * @desc    Get statuses for applications by IDs
 * @access  Private (Creator only)
 */
router.post('/campaigns/application-statuses', async (req, res, next) => {
    try {
        const { applicationIds } = req.body;
        const result = await campaignService.getApplicationStatuses(applicationIds);
        res.json(successResponse(result, 'Application statuses retrieved'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/creator/campaigns/contracts/:id/sign
 * @desc    Sign contract
 * @access  Private (Creator only)
 */
router.post('/campaigns/contracts/:id/sign', async (req, res, next) => {
    try {
        const { id } = req.params;
        const result = await collaborationService.signContract(id, 'creator');
        res.json(successResponse(result, 'Contract signed'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/creator/collabs/active
 * @desc    Get active collaborations
 * @access  Private (Creator only)
 */
router.get('/collabs/active', async (req, res, next) => {
    try {
        const result = await collaborationService.getActiveCollaborations(req.user.userId);
        res.json(
            successResponse(result, 'Active collaborations retrieved')
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/creator/collabs/completed
 * @desc    Get completed collaborations
 * @access  Private (Creator only)
 */
router.get('/collabs/completed', async (req, res, next) => {
    try {
        const result = await collaborationService.getCompletedCollaborations(req.user.userId);
        res.json(
            successResponse(result, 'Completed collaborations retrieved')
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/creator/collabs/submit-content
 * @desc    Submit content deliverable
 * @access  Private (Creator only)
 */
router.post('/collabs/submit-content', async (req, res, next) => {
    try {
        const { collaborationId, contentUrl } = req.body;
        const result = await collaborationService.submitContent(req.user.userId, collaborationId, contentUrl);
        res.json(
            successResponse(result, 'Content submitted')
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/creator/collabs/mark-complete
 * @desc    Mark collaboration as complete
 * @access  Private (Creator only)
 */
router.post('/collabs/mark-complete', async (req, res, next) => {
    try {
        const { collaborationId } = req.body;
        const result = await collaborationService.markComplete(req.user.userId, collaborationId);
        res.json(
            successResponse(result, 'Collaboration marked complete')
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/creator/wallet/balance
 * @desc    Get wallet balance
 * @access  Private (Creator only)
 */
router.get('/wallet/balance', async (req, res, next) => {
    try {
        const result = await creatorService.getWallet(req.user.userId);
        res.json(
            successResponse(result, 'Balance retrieved')
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/creator/wallet/transactions
 * @desc    Get transaction history
 * @access  Private (Creator only)
 */
router.get('/wallet/transactions', async (req, res, next) => {
    try {
        const { page, limit, offset } = getPaginationParams(req);
        const result = await paymentService.getTransactionHistory(req.user.userId, limit);

        res.json(
            paginatedResponse(result, page, limit, result.length)
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/creator/wallet/withdraw
 * @desc    Request withdrawal
 * @access  Private (Creator only)
 */
router.post('/wallet/withdraw', async (req, res, next) => {
    try {
        const { amount } = req.body;
        const result = await paymentService.requestWithdrawal(req.user.userId, amount);
        res.json(successResponse(result, 'Withdrawal requested'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/creator/wallet/payout-methods
 * @desc    Get payout methods
 * @access  Private (Creator only)
 */
router.get('/wallet/payout-methods', async (req, res, next) => {
    try {
        const result = await paymentService.getPayoutMethods(req.user.userId);
        res.json(successResponse(result, 'Payout methods retrieved'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/creator/wallet/add-payout-method
 * @desc    Add payout method
 * @access  Private (Creator only)
 */
router.post('/wallet/add-payout-method', async (req, res, next) => {
    try {
        const { type, details } = req.body;
        const result = await paymentService.addPayoutMethod(req.user.userId, type, details);
        res.json(successResponse(result, 'Payout method added'));
    } catch (error) {
        next(error);
    }
});

// =====================================================
// CREATOR ANALYTICS ROUTES
// =====================================================

/**
 * @route   GET /api/creator/analytics/performance
 * @desc    Get performance metrics
 * @access  Private (Creator only)
 */
router.get('/analytics/performance', async (req, res, next) => {
    try {
        const result = await analyticsService.getCreatorDashboard(req.user.userId);
        res.json(successResponse(result, 'Performance metrics retrieved'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/creator/analytics/earnings
 * @desc    Get earnings breakdown
 * @access  Private (Creator only)
 */
router.get('/analytics/earnings', async (req, res, next) => {
    try {
        const result = await analyticsService.getEarningsBreakdown(req.user.userId);
        res.json(successResponse(result, 'Earnings retrieved'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/creator/analytics/engagement-metrics
 * @desc    Get engagement statistics
 * @access  Private (Creator only)
 */
router.get('/analytics/engagement-metrics', async (req, res, next) => {
    try {
        res.json(
            successResponse({}, 'Engagement metrics retrieved')
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/creator/analytics/campaign-insights
 * @desc    Get campaign insights
 * @access  Private (Creator only)
 */
router.get('/analytics/campaign-insights', async (req, res, next) => {
    try {
        res.json(
            successResponse({}, 'Campaign insights retrieved')
        );
    } catch (error) {
        next(error);
    }
});

export default router;
