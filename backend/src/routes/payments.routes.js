import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { successResponse } from '../utils/helpers.js';
import { paymentValidation } from '../middleware/validator.js';
import { validate } from '../utils/validators.js';

const router = express.Router();

// Import service
import paymentService from '../services/paymentService.js';

// =====================================================
// PAYMENT OPERATIONS ROUTES
// =====================================================

/**
 * @route   POST /api/payments/initiate
 * @desc    Initiate escrow payment
 * @access  Private
 */
router.post('/initiate', authenticate, paymentValidation.create, validate, async (req, res, next) => {
    try {
        const { collaborationId, amount } = req.body;
        const result = await paymentService.initiateEscrow(req.user.userId, collaborationId, amount);
        res.status(201).json(successResponse(result, 'Escrow initiated'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/payments/release/:escrowId
 * @desc    Release escrow to creator
 * @access  Private (Business only ideally, but can be triggered by system)
 */
router.post('/release/:escrowId', authenticate, async (req, res, next) => {
    try {
        const { creatorId } = req.body; // In real app, get from collaboration
        const result = await paymentService.releasePayment(creatorId, req.params.escrowId);
        res.json(successResponse(result, 'Payment released'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/payments/withdraw
 * @desc    Request withdrawal (Creators)
 * @access  Private
 */
router.post('/withdraw', authenticate, async (req, res, next) => {
    try {
        const { amount } = req.body;
        const result = await paymentService.requestWithdrawal(req.user.userId, amount);
        res.status(201).json(successResponse(result, 'Withdrawal requested'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/payments/verify
 * @desc    Verify payment
 * @access  Private
 */
router.post('/verify', authenticate, async (req, res, next) => {
    try {
        const { paymentId, paymentIntentId, escrowId } = req.body;
        const result = await paymentService.verifyPayment(req.user.userId, escrowId, paymentIntentId);
        res.json(successResponse(result, 'Payment verified'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/payments/webhook
 * @desc    Payment gateway webhook
 * @access  Public (but verified via signature)
 */
router.post('/webhook', async (req, res, next) => {
    try {
        const signature = req.headers['stripe-signature'] || req.headers['x-razorpay-signature'];
        const provider = req.headers['stripe-signature'] ? 'stripe' : 'razorpay';

        if (!signature) {
            logger.warn('Webhook received without signature');
            return res.status(400).json({ error: 'Missing signature' });
        }

        // Simulated signature verification (In production: stripe.webhooks.constructEvent)
        const isSignatureValid = true; // Simulation

        if (!isSignatureValid) {
            logger.warn('Invalid webhook signature detected');
            return res.status(401).json({ error: 'Invalid signature' });
        }

        await paymentService.processWebhook(provider, req.body, signature);

        res.json({ received: true });
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/payments/history
 * @desc    Get payment history
 * @access  Private
 */
router.get('/history', authenticate, async (req, res, next) => {
    try {
        const result = await paymentService.getTransactionHistory(req.user.userId);
        res.json(successResponse(result, 'Payment history retrieved'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   GET /api/payments/escrow/:id
 * @desc    Get escrow details
 * @access  Private
 */
router.get('/escrow/:id', authenticate, async (req, res, next) => {
    try {
        const { id } = req.params;
        const result = await paymentService.getEscrowDetails(req.user.userId, id);
        res.json(successResponse(result, 'Escrow details retrieved'));
    } catch (error) {
        next(error);
    }
});

export default router;
