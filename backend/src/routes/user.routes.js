import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { successResponse } from '../utils/helpers.js';
import userService from '../services/userService.js';

const router = express.Router();

/**
 * @route   GET /api/user/me
 * @desc    Get current user profile
 * @access  Private
 */
router.get('/me', authenticate, async (req, res, next) => {
    try {
        const result = await userService.getUserProfile(req.user.userId);
        res.json(
            successResponse(result, 'User profile retrieved')
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   PATCH /api/user/update-basic-info
 * @desc    Update basic user information
 * @access  Private
 */
router.patch('/update-basic-info', authenticate, async (req, res, next) => {
    try {
        const result = await userService.updateBasicInfo(req.user.userId, req.body);
        res.json(
            successResponse(result, 'User information updated')
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   DELETE /api/user/delete-account
 * @desc    Delete user account
 * @access  Private
 */
router.delete('/delete-account', authenticate, async (req, res, next) => {
    try {
        await userService.deleteAccount(req.user.userId);
        res.json(
            successResponse(null, 'Account deleted successfully')
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/user/switch-role
 * @desc    Switch user role (if allowed)
 * @access  Private
 */
router.post('/switch-role', authenticate, async (req, res, next) => {
    try {
        const { role } = req.body;
        const result = await userService.switchRole(req.user.userId, role);
        res.json(
            successResponse(result, 'Role switched successfully')
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/user/account-status
 * @desc    Get account status
 * @access  Private
 */
router.get('/account-status', authenticate, async (req, res, next) => {
    try {
        const result = await userService.getAccountStatus(req.user.userId);
        res.json(
            successResponse(result, 'Account status retrieved')
        );
    } catch (error) {
        next(error);
    }
});

export default router;
