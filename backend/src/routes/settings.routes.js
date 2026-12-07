import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { successResponse } from '../utils/helpers.js';

const router = express.Router();

import settingsService from '../services/settingsService.js';
import supportService from '../services/supportService.js';

/**
 * @route   GET /api/settings/account
 * @desc    Get account settings (theme, language)
 * @access  Private
 */
router.get('/account', authenticate, async (req, res, next) => {
    try {
        const result = await settingsService.getSettings(req.user.userId);
        res.json(
            successResponse(result, 'Account settings retrieved')
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   PATCH /api/settings/account
 * @desc    Update account settings (theme, language)
 * @access  Private
 */
router.patch('/account', authenticate, async (req, res, next) => {
    try {
        const { language, theme } = req.body;
        const result = await settingsService.updateSettings(req.user.userId, { language, theme });
        res.json(
            successResponse(result, 'Account settings updated')
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/settings/notifications
 * @desc    Get notification preferences
 * @access  Private
 */
router.get('/notifications', authenticate, async (req, res, next) => {
    try {
        const result = await settingsService.getSettings(req.user.userId);
        res.json(
            successResponse(result.notification_preferences, 'Notification preferences retrieved')
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   PATCH /api/settings/notifications
 * @desc    Update notification preferences
 * @access  Private
 */
router.patch('/notifications', authenticate, async (req, res, next) => {
    try {
        const result = await settingsService.updateNotificationPreferences(req.user.userId, req.body);
        res.json(
            successResponse(result.notification_preferences, 'Notification preferences updated')
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/settings/help-support
 * @desc    Get help and support information
 * @access  Private
 */
router.get('/help-support', authenticate, async (req, res, next) => {
    try {
        res.json(
            successResponse({
                email: 'support@dego.com',
                faq: '/faq',
                documentation: '/docs'
            }, 'Help information retrieved')
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/settings/support-ticket
 * @desc    Create support ticket
 * @access  Private
 */
router.post('/support-ticket', authenticate, async (req, res, next) => {
    try {
        const { subject, description, category } = req.body;
        const result = await supportService.createTicket(req.user.userId, { subject, description, category });
        res.status(201).json(successResponse(result, 'Support ticket created'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/settings/security
 * @desc    Get security settings
 * @access  Private
 */
router.get('/security', authenticate, async (req, res, next) => {
    try {
        const result = await settingsService.getSecuritySettings(req.user.userId);
        res.json(successResponse(result, 'Security settings retrieved'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   PATCH /api/settings/security
 * @desc    Update security settings (password)
 * @access  Private
 */
router.patch('/security', authenticate, async (req, res, next) => {
    try {
        const { currentPassword, newPassword } = req.body;
        await settingsService.updatePassword(req.user.userId, currentPassword, newPassword);
        res.json(successResponse(null, 'Password updated successfully'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/settings/preferences
 * @desc    Get UI/display preferences
 * @access  Private
 */
router.get('/preferences', authenticate, async (req, res, next) => {
    try {
        const result = await settingsService.getPreferences(req.user.userId);
        res.json(successResponse(result, 'General preferences retrieved'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   PATCH /api/settings/preferences
 * @desc    Update preferences
 * @access  Private
 */
router.patch('/preferences', authenticate, async (req, res, next) => {
    try {
        const result = await settingsService.updatePreferences(req.user.userId, req.body);
        res.json(successResponse(result.general_preferences, 'Preferences updated'));
    } catch (error) {
        next(error);
    }
});

export default router;
