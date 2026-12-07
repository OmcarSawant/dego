import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { successResponse } from '../utils/helpers.js';

const router = express.Router();

import moderationService from '../services/moderationService.js';

/**
 * @route   POST /api/moderation/report-content
 * @desc    Report content
 * @access  Private
 */
router.post('/report-content', authenticate, async (req, res, next) => {
    try {
        const { contentType, contentId, reason } = req.body;
        const result = await moderationService.reportContent(req.user.userId, contentType, contentId, reason);

        res.json(
            successResponse(result, 'Content reported')
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/moderation/report-user
 * @desc    Report user
 * @access  Private
 */
router.post('/report-user', authenticate, async (req, res, next) => {
    try {
        const { reportedUserId, reason } = req.body;
        const result = await moderationService.reportUser(req.user.userId, reportedUserId, reason);

        res.json(
            successResponse(result, 'User reported')
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/moderation/my-reports
 * @desc    Get user's reports
 * @access  Private
 */
router.get('/my-reports', authenticate, async (req, res, next) => {
    try {
        const result = await moderationService.getMyReports(req.user.userId);
        res.json(
            successResponse(result, 'Reports retrieved')
        );
    } catch (error) {
        next(error);
    }
});

export default router;
