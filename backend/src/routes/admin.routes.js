import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { requireAdmin } from '../middleware/rbac.js';
import { successResponse, paginatedResponse, getPaginationParams } from '../utils/helpers.js';
import campaignRepository from '../repositories/campaignRepository.js';
import userRepository from '../repositories/userRepository.js';
import analyticsRepository from '../repositories/analyticsRepository.js';
import adminService from '../services/adminService.js';

const router = express.Router();

// Apply admin protection to all routes
router.use(authenticate, requireAdmin);

/**
 * @route   GET /api/admin/users
 * @desc    Get all users (with filters)
 * @access  Private (Admin only)
 */
router.get('/users', async (req, res, next) => {
    try {
        const { page, limit, offset } = getPaginationParams(req);
        const { role } = req.query;

        let result;
        if (role) {
            const users = await userRepository.findByRole(role);
            result = { users, total: users.length };
        } else {
            result = await userRepository.findAll(offset, limit);
        }

        res.json(
            paginatedResponse(result.users, page, limit, result.total)
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/admin/campaigns
 * @desc    Get all campaigns
 * @access  Private (Admin only)
 */
router.get('/campaigns', async (req, res, next) => {
    try {
        const { page, limit, offset } = getPaginationParams(req);

        // Fetch all campaigns (all statuses)
        const campaigns = await campaignRepository.search({ status: 'all' });

        res.json(
            paginatedResponse(campaigns, page, limit, campaigns.length)
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   PATCH /api/admin/suspend-user/:id
 * @desc    Suspend user account
 * @access  Private (Admin only)
 */
router.patch('/suspend-user/:id', async (req, res, next) => {
    try {
        const { id } = req.params;
        const { reason } = req.body;

        await userRepository.update(id, { status: 'suspended' });

        res.json(
            successResponse(null, `User suspended. Reason: ${reason || 'Not specified'}`)
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   PATCH /api/admin/approve-verification
 * @desc    Approve KYC verification
 * @access  Private (Admin only)
 */
router.patch('/approve-verification', async (req, res, next) => {
    try {
        const { verificationId, approved } = req.body;
        const result = await adminService.handleVerification(verificationId, approved);
        res.json(successResponse(result, approved ? 'Verification approved' : 'Verification rejected'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/admin/transactions
 * @desc    Get all transactions
 * @access  Private (Admin only)
 */
router.get('/transactions', async (req, res, next) => {
    try {
        const { page, limit, offset } = getPaginationParams(req);
        const result = await adminService.getTransactions(offset, limit);
        res.json(
            paginatedResponse(result.transactions, page, limit, result.total)
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/admin/platform-analytics
 * @desc    Get platform-wide analytics
 * @access  Private (Admin only)
 */
router.get('/platform-analytics', async (req, res, next) => {
    try {
        const result = await adminService.getPlatformStats();
        res.json(successResponse(result, 'Platform analytics retrieved'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/admin/reports
 * @desc    Get all reports for moderation
 * @access  Private (Admin only)
 */
router.get('/reports', async (req, res, next) => {
    try {
        const { page, limit, offset } = getPaginationParams(req);
        const { status } = req.query;
        const result = await adminService.getReports(offset, limit, status);
        res.json(
            paginatedResponse(result.reports, page, limit, result.total)
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   PATCH /api/admin/resolve-report
 * @desc    Resolve a report
 * @access  Private (Admin only)
 */
router.patch('/resolve-report', async (req, res, next) => {
    try {
        const { reportId, action, notes } = req.body;
        const result = await adminService.resolveReport(reportId, action, notes);
        res.json(successResponse(result, 'Report resolved'));
    } catch (error) {
        next(error);
    }
});

export default router;
