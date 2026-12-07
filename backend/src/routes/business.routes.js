import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { requireBusiness } from '../middleware/rbac.js';
import upload from '../middleware/upload.js';
import { successResponse, paginatedResponse, getPaginationParams } from '../utils/helpers.js';
import { campaignValidation } from '../middleware/validator.js';
import { validate } from '../utils/validators.js';

const router = express.Router();

// All business routes require business role
router.use(authenticate, requireBusiness);

// Import services
import businessService from '../services/businessService.js';
import campaignService from '../services/campaignService.js';
import analyticsService from '../services/analyticsService.js';
import matchingService from '../services/matchingService.js';
import creatorService from '../services/creatorService.js';
import collaborationService from '../services/collaborationService.js';
import paymentService from '../services/paymentService.js';

// =====================================================
// BUSINESS DASHBOARD ROUTES
// =====================================================

/**
 * @route   GET /api/business/dashboard
 * @desc    Get business dashboard data
 * @access  Private (Business only)
 */
router.get('/dashboard', async (req, res, next) => {
    try {
        console.log(`[BusinessRoute] Fetching dashboard for user: ${req.user.userId}`);
        const result = await analyticsService.getBusinessDashboard(req.user.userId);
        res.json(successResponse(result, 'Dashboard data retrieved'));
    } catch (error) {
        console.error(`[BusinessRoute] Dashboard error: ${error.message}`);
        next(error);
    }
});

// =====================================================
// BUSINESS PROFILE ROUTES
// =====================================================

/**
 * @route   GET /api/business/profile
 * @desc    Get business profile
 * @access  Private (Business only)
 */
router.get('/profile', async (req, res, next) => {
    try {
        console.log(`[BusinessRoute] Fetching profile for user: ${req.user.userId}`);
        const result = await businessService.getProfile(req.user.userId);
        res.json(successResponse(result, 'Business profile retrieved'));
    } catch (error) {
        console.error(`[BusinessRoute] Fetch profile error: ${error.message}`);
        next(error);
    }
});

/**
 * @route   PATCH /api/business/profile/edit
 * @desc    Edit business profile
 * @access  Private (Business only)
 */
router.patch('/profile/edit', async (req, res, next) => {
    try {
        const result = await businessService.updateProfile(req.user.userId, req.body);
        res.json(successResponse(result, 'Profile updated'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/business/profile/upload-logo
 * @desc    Upload logo
 * @access  Private (Business only)
 */
router.post('/profile/upload-logo', upload.single('logo'), async (req, res, next) => {
    try {
        if (!req.file) throw new Error('No logo file uploaded');
        const logoUrl = `/uploads/${req.file.filename}`;
        await businessService.updateProfile(req.user.userId, { logo_url: logoUrl });
        res.json(successResponse({ logoUrl }, 'Logo uploaded'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/business/profile/upload-cover
 * @desc    Upload cover image
 * @access  Private (Business only)
 */
router.post('/profile/upload-cover', upload.single('cover'), async (req, res, next) => {
    try {
        if (!req.file) throw new Error('No cover file uploaded');
        const coverUrl = `/uploads/${req.file.filename}`;
        await businessService.updateProfile(req.user.userId, { cover_url: coverUrl });
        res.json(successResponse({ coverUrl }, 'Cover uploaded'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/business/profile/brand-assets
 * @desc    Get brand assets
 * @access  Private (Business only)
 */
router.get('/profile/brand-assets', async (req, res, next) => {
    try {
        // Retrieve profile which contains brand assets or related data if expanded
        const profile = await businessService.getProfile(req.user.userId);
        res.json(successResponse(profile.brand_assets || [], 'Brand assets retrieved'));
    } catch (error) {
        next(error);
    }
});









// =====================================================
// CAMPAIGN MANAGEMENT ROUTES
// =====================================================

/**
 * @route   POST /api/business/campaign/create
 * @desc    Create new campaign
 * @access  Private (Business only)
 */
router.post('/campaign/create', campaignValidation.create, validate, async (req, res, next) => {
    try {
        const result = await campaignService.createCampaign(req.user.userId, req.body);
        res.status(201).json(successResponse(result, 'Campaign created'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/business/campaign/my-campaigns
 * @desc    Get all campaigns for business
 * @access  Private (Business only)
 */
router.get('/campaign/my-campaigns', async (req, res, next) => {
    try {
        const result = await campaignService.getBusinessCampaigns(req.user.userId);
        res.json(successResponse(result, 'Campaigns retrieved'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/business/campaign/:id
 * @desc    Get campaign details
 * @access  Private (Business only)
 */
router.get('/campaign/:id', async (req, res, next) => {
    try {
        const result = await campaignService.getCampaign(req.params.id);
        res.json(successResponse(result, 'Campaign retrieved'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   PATCH /api/business/campaign/:id
 * @desc    Update campaign
 * @access  Private (Business only)
 */
router.patch('/campaign/:id', campaignValidation.update, validate, async (req, res, next) => {
    try {
        const result = await campaignService.updateCampaign(req.user.userId, req.params.id, req.body);
        res.json(successResponse(result, 'Campaign updated'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/business/campaign/:id/deliverable
 * @desc    Add deliverable requirement to campaign
 * @access  Private (Business only)
 */
router.post('/campaign/:id/deliverable', async (req, res, next) => {
    try {
        const result = await campaignService.addDeliverable(req.user.userId, req.params.id, req.body);
        res.json(successResponse(result, 'Deliverable added'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   DELETE /api/business/campaign/:id
 * @desc    Delete campaign
 * @access  Private (Business only)
 */
router.delete('/campaign/:id', async (req, res, next) => {
    try {
        await campaignService.deleteCampaign(req.user.userId, req.params.id);
        res.json(successResponse(null, 'Campaign deleted'));
    } catch (error) {
        next(error);
    }
});

// =====================================================
// CAMPAIGN OPERATIONS ROUTES
// =====================================================

/**
 * @route   GET /api/business/campaign-management/applicants/:campaignId
 * @desc    Get campaign applicants
 * @access  Private (Business only)
 */
router.get('/campaign-management/applicants/:campaignId', async (req, res, next) => {
    try {
        const { campaignId } = req.params;
        const result = await campaignService.getCampaignApplications(req.user.userId, campaignId);
        res.json(successResponse(result, 'Applicants retrieved'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/business/campaign-management/invited/:campaignId
 * @desc    Get invited creators
 * @access  Private (Business only)
 */
router.get('/campaign-management/invited/:campaignId', async (req, res, next) => {
    try {
        const { campaignId } = req.params;
        const result = await campaignService.getCampaignApplications(req.user.userId, campaignId, 'invited');
        res.json(successResponse(result, 'Invited creators retrieved'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/business/campaign-management/applied/:campaignId
 * @desc    Get creators who applied
 * @access  Private (Business only)
 */
router.get('/campaign-management/applied/:campaignId', async (req, res, next) => {
    try {
        const { campaignId } = req.params;
        const result = await campaignService.getCampaignApplications(req.user.userId, campaignId, 'applied');
        res.json(successResponse(result, 'Applied creators retrieved'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/business/campaign-management/invite-creator
 * @desc    Invite creator to campaign
 * @access  Private (Business only)
 */
router.post('/campaign-management/invite-creator', async (req, res, next) => {
    console.log('[Route:Business] POST /campaign-management/invite-creator called');
    console.log('[Route:Business] Body:', req.body);
    console.log('[Route:Business] User:', req.user?.userId || req.user?.id);
    try {
        const { campaignId, creatorId } = req.body;
        const result = await campaignService.inviteCreator(req.user.userId || req.user.id, campaignId, creatorId);
        console.log('[Route:Business] Success result:', result ? 'result exists' : 'result is null');
        res.json(successResponse(result, 'Creator invited'));
    } catch (error) {
        console.error('[Route:Business] Error caught in route:', error);
        next(error);
    }
});

/**
 * @route   POST /api/business/campaign-management/accept-creator
 * @desc    Accept creator application
 * @access  Private (Business only)
 */
router.post('/campaign-management/accept-creator', async (req, res, next) => {
    try {
        const { applicationId } = req.body;
        const result = await campaignService.manageApplication(req.user.userId, applicationId, 'accepted');
        res.json(successResponse(result, 'Creator accepted'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/business/campaign-management/reject-creator
 * @desc    Reject creator application
 * @access  Private (Business only)
 */
router.post('/campaign-management/reject-creator', async (req, res, next) => {
    try {
        const { applicationId } = req.body;
        const result = await campaignService.manageApplication(req.user.userId, applicationId, 'rejected');
        res.json(successResponse(result, 'Creator rejected'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/business/campaign-management/application-statuses
 * @desc    Get statuses for applications by IDs
 * @access  Private (Business only)
 */
router.post('/campaign-management/application-statuses', async (req, res, next) => {
    try {
        const { applicationIds } = req.body;
        const result = await campaignService.getApplicationStatuses(applicationIds);
        res.json(successResponse(result, 'Application statuses retrieved'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/business/campaign-management/remove-creator
 * @desc    Remove creator from campaign
 * @access  Private (Business only)
 */
router.post('/campaign-management/remove-creator', async (req, res, next) => {
    try {
        const { collaborationId } = req.body;
        const result = await collaborationService.cancelCollaboration(collaborationId);
        res.json(successResponse(result, 'Creator removed'));
    } catch (error) {
        next(error);
    }
});

// =====================================================
// CONTRACT MANAGEMENT ROUTES
// =====================================================

/**
 * @route   POST /api/business/contracts/generate
 * @desc    Generate contract for collaboration
 * @access  Private (Business only)
 */
router.post('/contracts/generate', async (req, res, next) => {
    try {
        const { collaborationId, terms } = req.body;
        const result = await collaborationService.generateContract(collaborationId, terms);
        res.json(successResponse(result, 'Contract generated'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/business/contracts/templates
 * @desc    Get contract templates
 * @access  Private (Business only)
 */
router.get('/contracts/templates', async (req, res, next) => {
    try {
        const result = await collaborationService.getContractTemplates();
        res.json(successResponse(result, 'Templates retrieved'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/business/contracts
 * @desc    List business contracts from collaborations
 * @access  Private (Business only)
 */
router.get('/contracts', async (req, res, next) => {
    try {
        const collabs = await collaborationService.getBusinessCollaborations(req.user.userId);
        const contracts = await Promise.all(
            (collabs || []).map(async (c) => {
                try {
                    const contract = await collaborationService.getContract(c.id);
                    return { ...contract, collaboration: c };
                } catch {
                    return null;
                }
            })
        );
        res.json(successResponse(contracts.filter(Boolean), 'Contracts retrieved'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/business/contracts/:id
 * @desc    Get contract details
 * @access  Private (Business only)
 */
router.get('/contracts/:id', async (req, res, next) => {
    try {
        const { id } = req.params;
        const result = await collaborationService.getContract(id);
        res.json(successResponse(result, 'Contract retrieved'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/business/contracts/sign
 * @desc    Sign contract
 * @access  Private (Business only)
 */
router.post('/contracts/sign', async (req, res, next) => {
    try {
        const { contractId } = req.body;
        const result = await collaborationService.signContract(contractId, 'business');
        res.json(successResponse(result, 'Contract signed'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/business/contracts/terminate
 * @desc    Terminate contract
 * @access  Private (Business only)
 */
router.post('/contracts/terminate', async (req, res, next) => {
    try {
        const { contractId, reason } = req.body;
        const result = await collaborationService.terminateContract(contractId, reason);
        res.json(successResponse(result, 'Contract terminated'));
    } catch (error) {
        next(error);
    }
});

// =====================================================
// PAYMENT ROUTES
// =====================================================

/**
 * @route   POST /api/business/payments/escrow-deposit
 * @desc    Deposit funds to escrow
 * @access  Private (Business only)
 */
router.post('/payments/escrow-deposit', async (req, res, next) => {
    try {
        const { collaborationId, amount } = req.body;
        const result = await paymentService.initiateEscrow(req.user.userId, collaborationId, amount);
        res.json(successResponse(result, 'Funds deposited to escrow'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/business/payments/release-payment
 * @desc    Release payment to creator
 * @access  Private (Business only)
 */
router.post('/payments/release-payment', async (req, res, next) => {
    try {
        const { escrowId, creatorId } = req.body;
        const result = await paymentService.releasePayment(creatorId, escrowId);
        res.json(successResponse(result, 'Payment released'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/business/payments/refund
 * @desc    Request refund
 * @access  Private (Business only)
 */
router.post('/payments/refund', async (req, res, next) => {
    try {
        const { escrowId, reason } = req.body;
        const result = await paymentService.processRefund(req.user.userId, escrowId, reason);
        res.json(successResponse(result, 'Refund processed'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/business/payments/payment-status/:contractId
 * @desc    Get payment status for contract
 * @access  Private (Business only)
 */
router.get('/payments/payment-status/:escrowId', async (req, res, next) => {
    try {
        const { escrowId } = req.params;
        const result = await paymentService.getEscrowDetails(req.user.userId, escrowId);
        res.json(successResponse(result, 'Payment status retrieved'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/business/payments/invoices
 * @desc    Get invoices
 * @access  Private (Business only)
 */
router.get('/payments/invoices', async (req, res, next) => {
    try {
        const result = await paymentService.getTransactionHistory(req.user.userId);
        res.json(successResponse(result, 'Invoices/Transactions retrieved'));
    } catch (error) {
        next(error);
    }
});

// =====================================================
// DISCOVER CREATORS ROUTES
// =====================================================

/**
 * @route   GET /api/business/discover/creators
 * @desc    Search/browse creators
 * @access  Private (Business only)
 */
router.get('/discover/creators', async (req, res, next) => {
    try {
        const { page, limit, offset } = getPaginationParams(req);
        const { niche, country, verificationStatus } = req.query;

        const creators = await matchingService.searchCreators({
            niche,
            country,
            verificationStatus,
            limit
        });

        res.json(
            paginatedResponse(creators, page, limit, creators.length)
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/business/discover/creator/:id
 * @desc    Get creator profile (public view)
 * @access  Private (Business only)
 */
router.get('/discover/creator/:id', async (req, res, next) => {
    try {
        const { id } = req.params;
        const result = await creatorService.getProfile(id);
        res.json(successResponse(result, 'Creator profile retrieved'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/business/discover/save-creator
 * @desc    Save/bookmark creator
 * @access  Private (Business only)
 */
router.post('/discover/save-creator', async (req, res, next) => {
    try {
        const { creatorId } = req.body;
        const result = await businessService.saveCreator(req.user.userId, creatorId);
        res.json(successResponse(result, 'Creator saved'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/business/discover/saved-creators
 * @desc    Get saved/bookmarked creators
 * @access  Private (Business only)
 */
router.get('/discover/saved-creators', async (req, res, next) => {
    try {
        const result = await businessService.getSavedCreators(req.user.userId);
        res.json(successResponse(result, 'Saved creators retrieved'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/business/discover/invite-creator
 * @desc    Invite creator to campaign
 * @access  Private (Business only)
 */
router.post('/discover/invite-creator', async (req, res, next) => {
    try {
        const { creatorId, campaignId } = req.body;
        const result = await campaignService.inviteCreator(req.user.userId, campaignId, creatorId);
        res.json(successResponse(result, 'Creator invited'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/business/discover/filters
 * @desc    Get search filters
 * @access  Private (Business only)
 */
router.get('/discover/filters', async (req, res, next) => {
    try {
        res.json(
            successResponse({
                niches: ['Technology', 'Fashion', 'Fitness', 'Beauty', 'Gaming', 'Travel', 'Food', 'Finance', 'Education', 'Lifestyle'],
                platforms: ['Instagram', 'TikTok', 'YouTube', 'X'],
                followerRanges: [
                    { label: 'Nano (1K - 10K)', min: 1000, max: 10000 },
                    { label: 'Micro (10K - 100K)', min: 10000, max: 100000 },
                    { label: 'Mid-tier (100K - 500K)', min: 100000, max: 500000 },
                    { label: 'Macro (500K+)', min: 500000, max: null }
                ]
            }, 'Filters retrieved')
        );
    } catch (error) {
        next(error);
    }
});

// =====================================================
// BUSINESS ANALYTICS ROUTES
// =====================================================

/**
 * @route   GET /api/business/analytics/campaign-performance
 * @desc    Get campaign performance metrics
 * @access  Private (Business only)
 */
router.get('/analytics/campaign-performance', async (req, res, next) => {
    try {
        const { campaignId } = req.query;
        const result = await analyticsService.getCampaignPerformance(campaignId);
        res.json(successResponse(result, 'Campaign performance retrieved'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/business/analytics/spend-summary
 * @desc    Get spending summary
 * @access  Private (Business only)
 */
router.get('/analytics/spend-summary', async (req, res, next) => {
    try {
        const result = await analyticsService.getBusinessDashboard(req.user.userId);
        res.json(successResponse(result, 'Spend summary retrieved'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/business/analytics/roi
 * @desc    Get return on investment
 * @access  Private (Business only)
 */
router.get('/analytics/roi', async (req, res, next) => {
    try {
        const result = await analyticsService.getBusinessROI(req.user.userId);
        res.json(successResponse(result, 'ROI retrieved'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/business/analytics/creator-performance
 * @desc    Get creator performance metrics
 * @access  Private (Business only)
 */
router.get('/analytics/creator-performance', async (req, res, next) => {
    try {
        const result = await analyticsService.getCreatorPerformanceForBusiness(req.user.userId);
        res.json(successResponse(result, 'Creator performance retrieved'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/business/analytics/full-report
 * @desc    Get comprehensive analytics report
 * @access  Private (Business only)
 */
router.get('/analytics/full-report', async (req, res, next) => {
    try {
        const result = await analyticsService.getDetailedBusinessAnalytics(req.user.userId);
        res.json(successResponse(result, 'Full analytics report retrieved'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/business/collaborations
 * @desc    Get all collaborations for business
 * @access  Private (Business only)
 */
router.get('/collaborations', async (req, res, next) => {
    try {
        const result = await collaborationService.getBusinessCollaborations(req.user.userId);
        res.json(successResponse(result, 'Collaborations retrieved'));
    } catch (error) {
        next(error);
    }
});

// =====================================================
// PAYMENT METHODS ROUTES
// =====================================================

router.get('/payments/methods', async (req, res, next) => {
    try {
        const result = await businessService.getPaymentMethods(req.user.userId);
        res.json(successResponse(result, 'Payment methods retrieved'));
    } catch (error) {
        next(error);
    }
});

router.post('/payments/methods', async (req, res, next) => {
    try {
        const result = await businessService.addPaymentMethod(req.user.userId, req.body);
        res.status(201).json(successResponse(result, 'Payment method added'));
    } catch (error) {
        next(error);
    }
});

router.delete('/payments/methods/:id', async (req, res, next) => {
    try {
        await businessService.removePaymentMethod(req.user.userId, req.params.id);
        res.json(successResponse(null, 'Payment method removed'));
    } catch (error) {
        next(error);
    }
});

router.patch('/payments/methods/:id/default', async (req, res, next) => {
    try {
        await businessService.setDefaultPaymentMethod(req.user.userId, req.params.id);
        res.json(successResponse(null, 'Default payment method updated'));
    } catch (error) {
        next(error);
    }
});

// =====================================================
// CRM ROUTES
// =====================================================

router.get('/crm/creators', async (req, res, next) => {
    try {
        const result = await businessService.getCrmCreators(req.user.userId);
        res.json(successResponse(result, 'CRM creators retrieved'));
    } catch (error) {
        next(error);
    }
});

router.patch('/crm/creators/:creatorId', async (req, res, next) => {
    try {
        const result = await businessService.updateCrmCreator(req.user.userId, req.params.creatorId, req.body);
        res.json(successResponse(result, 'CRM creator updated'));
    } catch (error) {
        next(error);
    }
});

// =====================================================
// TEAM MANAGEMENT ROUTES
// =====================================================

router.get('/team', async (req, res, next) => {
    try {
        const result = await businessService.getTeam(req.user.userId);
        res.json(successResponse(result, 'Team retrieved'));
    } catch (error) {
        next(error);
    }
});

router.post('/team/invite', async (req, res, next) => {
    try {
        const { email, role } = req.body;
        const result = await businessService.inviteTeamMember(req.user.userId, req.user.email, email, role);
        res.status(201).json(successResponse(result, 'Team member invited'));
    } catch (error) {
        next(error);
    }
});

router.patch('/team/:memberId', async (req, res, next) => {
    try {
        const { role } = req.body;
        const result = await businessService.updateTeamMemberRole(req.user.userId, req.user.email, req.params.memberId, role);
        res.json(successResponse(result, 'Team member role updated'));
    } catch (error) {
        next(error);
    }
});

router.delete('/team/:memberId', async (req, res, next) => {
    try {
        await businessService.removeTeamMember(req.user.userId, req.user.email, req.params.memberId);
        res.json(successResponse(null, 'Team member removed'));
    } catch (error) {
        next(error);
    }
});

// =====================================================
// WORKFLOWS ROUTES
// =====================================================

router.get('/workflows', async (req, res, next) => {
    try {
        const result = await businessService.getWorkflows(req.user.userId);
        res.json(successResponse(result, 'Workflows retrieved'));
    } catch (error) {
        next(error);
    }
});

router.post('/workflows', async (req, res, next) => {
    try {
        const result = await businessService.createWorkflow(req.user.userId, req.body);
        res.status(201).json(successResponse(result, 'Workflow created'));
    } catch (error) {
        next(error);
    }
});

router.patch('/workflows/:id/toggle', async (req, res, next) => {
    try {
        const result = await businessService.toggleWorkflow(req.user.userId, req.params.id);
        res.json(successResponse(result, 'Workflow status toggled'));
    } catch (error) {
        next(error);
    }
});

router.delete('/workflows/:id', async (req, res, next) => {
    try {
        await businessService.deleteWorkflow(req.user.userId, req.params.id);
        res.json(successResponse(null, 'Workflow deleted'));
    } catch (error) {
        next(error);
    }
});

router.post('/workflows/:id/run', async (req, res, next) => {
    try {
        const result = await businessService.runWorkflow(req.user.userId, req.params.id);
        res.json(successResponse(result, 'Workflow executed'));
    } catch (error) {
        next(error);
    }
});

export default router;
