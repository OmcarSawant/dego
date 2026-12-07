import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { successResponse } from '../utils/helpers.js';

const router = express.Router();

import verificationService from '../services/verificationService.js';

/**
 * @route   POST /api/verification/kyc-submit
 * @desc    Submit KYC documents
 * @access  Private
 */
router.post('/kyc-submit', authenticate, async (req, res, next) => {
    try {
        const { documentType, documentUrl } = req.body;
        const result = await verificationService.submitKYC(req.user.userId, req.user.role, {
            document_type: documentType,
            document_url: documentUrl
        });

        res.json(
            successResponse(result, 'KYC documents submitted')
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/verification/kyc-status
 * @desc    Get KYC verification status
 * @access  Private
 */
router.get('/kyc-status', authenticate, async (req, res, next) => {
    try {
        const result = await verificationService.getVerificationStatus(req.user.userId);
        res.json(
            successResponse(result, 'KYC status retrieved')
        );
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/verification/social-verification
 * @desc    Verify social media account
 * @access  Private
 */
router.post('/social-verification', authenticate, async (req, res, next) => {
    try {
        const { socialId } = req.body;
        const result = await verificationService.verifySocialAccount(req.user.userId, socialId);

        res.json(
            successResponse(result, 'Social verification successful')
        );
    } catch (error) {
        next(error);
    }
});

export default router;
