import express from 'express';
import authService from '../services/authService.js';
import { authValidation } from '../middleware/validator.js';
import { validate } from '../utils/validators.js';
import { successResponse, errorResponse } from '../utils/helpers.js';

const router = express.Router();

/**
 * @route   POST /api/auth/register
 * @desc    Register new user
 * @access  Public
 */
router.post('/register', authValidation.register, validate, async (req, res, next) => {
    try {
        const { email, password, role, fullName } = req.body;
        console.log(`[AuthRoute] Incoming registration request for: ${email}`);

        const result = await authService.register(email, password, role, fullName);

        console.log(`[AuthRoute] Registration successful for: ${email}`);
        res.status(201).json(
            successResponse(result, 'User registered successfully')
        );
    } catch (error) {
        console.log(`[AuthRoute] Registration error for ${req.body.email}: ${error.message}`);
        next(error);
    }
});

/**
 * @route   POST /api/auth/login
 * @desc    Login user
 * @access  Public
 */
router.post('/login', authValidation.login, validate, async (req, res, next) => {
    try {
        const { email, password } = req.body;
        console.log(`[AuthRoute] Incoming login request for: ${email}`);

        const result = await authService.login(email, password);

        console.log(`[AuthRoute] Login successful for: ${email}`);
        res.json(
            successResponse(result, 'Login successful')
        );
    } catch (error) {
        console.log(`[AuthRoute] Login error for ${req.body.email}: ${error.message}`);
        next(error);
    }
});

/**
 * @route   POST /api/auth/google-login
 * @desc    Login or register with Google
 * @access  Public
 */
router.post('/google-login', async (req, res, next) => {
    try {
        const { idToken, role } = req.body;
        console.log(`[AuthRoute] Incoming Google login request, role provided: ${role}`);

        const result = await authService.googleLogin(idToken, role);

        console.log(`[AuthRoute] Google login successful for: ${result.user.email}`);
        res.json(
            successResponse(result, 'Login successful')
        );
    } catch (error) {
        console.log(`[AuthRoute] Google login error: ${error.message}`);
        next(error);
    }
});

/**
 * @route   POST /api/auth/refresh-token
 * @desc    Refresh access token
 * @access  Public
 */
router.post('/refresh-token', authValidation.refreshToken, validate, async (req, res, next) => {
    try {
        const { refreshToken } = req.body;

        const result = await authService.refreshToken(refreshToken);

        res.json(
            successResponse(result, 'Token refreshed successfully')
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user
 * @access  Public
 */
router.post('/logout', async (req, res, next) => {
    try {
        const { refreshToken } = req.body;

        await authService.logout(refreshToken);

        res.json(
            successResponse(null, 'Logout successful')
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/auth/verify-email
 * @desc    Verify email address
 * @access  Public
 */
router.post('/verify-email', async (req, res, next) => {
    try {
        const { token } = req.body;

        await authService.verifyEmail(token);

        res.json(
            successResponse(null, 'Email verified successfully')
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/auth/resend-verification
 * @desc    Resend verification email
 * @access  Public
 */
router.post('/resend-verification', async (req, res, next) => {
    try {
        const { email } = req.body;

        await authService.resendVerification(email);

        res.json(
            successResponse(null, 'Verification email sent')
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/auth/forgot-password
 * @desc    Request password reset
 * @access  Public
 */
router.post('/forgot-password', authValidation.forgotPassword, validate, async (req, res, next) => {
    try {
        const { email } = req.body;

        await authService.forgotPassword(email);

        res.json(
            successResponse(null, 'Password reset email sent')
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/auth/reset-password
 * @desc    Reset password
 * @access  Public
 */
router.post('/reset-password', authValidation.resetPassword, validate, async (req, res, next) => {
    try {
        const { token, password } = req.body;

        await authService.resetPassword(token, password);

        res.json(
            successResponse(null, 'Password reset successful')
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/auth/legal/terms
 * @desc    Get terms of service
 * @access  Public
 */
router.get('/legal/terms', async (req, res) => {
    res.json(
        successResponse({ content: 'Terms of Service content here' })
    );
});

/**
 * @route   GET /api/auth/legal/privacy
 * @desc    Get privacy policy
 * @access  Public
 */
router.get('/legal/privacy', async (req, res) => {
    res.json(
        successResponse({ content: 'Privacy Policy content here' })
    );
});

/**
 * @route   GET /api/auth/legal/cookies
 * @desc    Get cookie policy
 * @access  Public
 */
router.get('/legal/cookies', async (req, res) => {
    res.json(
        successResponse({ content: 'Cookie Policy content here' })
    );
});

export default router;
