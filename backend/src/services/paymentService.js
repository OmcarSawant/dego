import paymentRepository from '../repositories/paymentRepository.js';
import logger from '../utils/logger.js';

class PaymentService {
    /**
     * Create an escrow payment for a collaboration
     * @param {String} businessId
     * @param {String} collaborationId
     * @param {Number} amount
     * @returns {Promise<Object>}
     */
    async initiateEscrow(businessId, collaborationId, amount) {
        try {
            // Create escrow record
            const escrow = await paymentRepository.createEscrow({
                collaboration_id: collaborationId,
                amount,
                status: 'funded' // Assuming payment is processed immediately by gateway
            });

            // Log transaction
            await paymentRepository.createTransaction({
                escrow_id: escrow.id,
                from_user_id: businessId,
                amount,
                type: 'deposit',
                status: 'success'
            });

            logger.info('Escrow initiated', { escrowId: escrow.id, collaborationId });
            return escrow;
        } catch (error) {
            logger.error('Initiate escrow failed', error);
            throw error;
        }
    }

    /**
     * Release escrow payment to creator
     * @param {String} creatorId
     * @param {String} escrowId
     * @returns {Promise<Object>}
     */
    async releasePayment(creatorId, escrowId) {
        try {
            // Update escrow status
            const escrow = await paymentRepository.updateEscrowStatus(escrowId, 'released');

            // Add to creator wallet balance
            await paymentRepository.updateWallet(creatorId, escrow.amount);

            // Log transaction
            await paymentRepository.createTransaction({
                escrow_id: escrowId,
                to_user_id: creatorId,
                amount: escrow.amount,
                type: 'release',
                status: 'success'
            });

            logger.info('Payment released', { escrowId, creatorId });
            return escrow;
        } catch (error) {
            logger.error('Release payment failed', error);
            throw error;
        }
    }

    /**
     * Process withdrawal for creator
     * @param {String} creatorId
     * @param {Number} amount
     * @returns {Promise<Object>}
     */
    async requestWithdrawal(creatorId, amount) {
        try {
            // Check balance (Logic should be in repo or here)
            // For now, allow request and mark as pending
            const withdrawal = await paymentRepository.createWithdrawal({
                creator_id: creatorId,
                amount,
                status: 'pending'
            });

            // Deduct from wallet balance
            await paymentRepository.updateWallet(creatorId, -amount);

            logger.info('Withdrawal requested', { creatorId, amount });
            return withdrawal;
        } catch (error) {
            logger.error('Withdrawal request failed', error);
            throw error;
        }
    }
    /**
     * Verify payment status with gateway
     */
    async verifyPayment(userId, escrowId, paymentIntentId) {
        try {
            // Simulated gateway API call (Stripe/Razorpay)
            // In a real app: const intent = await stripe.paymentIntents.retrieve(paymentIntentId)
            const simulationSuccess = Math.random() > 0.02; // 98% success rate

            if (!simulationSuccess) {
                throw new Error('Payment gateway verification failed');
            }

            await paymentRepository.updateEscrowStatus(escrowId, 'funded');
            logger.info('Payment verified and escrow funded via simulation', { escrowId, userId, paymentIntentId });

            return { verified: true, gateway_status: 'succeeded' };
        } catch (error) {
            logger.error('Payment verification failed', error);
            throw error;
        }
    }

    /**
     * Process a refund to the business
     */
    async processRefund(businessId, escrowId, reason) {
        try {
            const escrow = await paymentRepository.findEscrowById(escrowId);
            if (!escrow || escrow.collaboration.business_id !== businessId) {
                throw new Error('Escrow not found or access denied');
            }

            if (escrow.status !== 'funded') {
                throw new Error('Only funded escrows can be refunded');
            }

            // Update escrow status
            await paymentRepository.updateEscrowStatus(escrowId, 'refunded');

            // Log refund transaction
            await paymentRepository.createTransaction({
                escrow_id: escrowId,
                to_user_id: businessId,
                amount: escrow.amount,
                type: 'refund',
                status: 'success',
                metadata: { reason }
            });

            logger.info('Refund processed', { escrowId, businessId, reason });
            return { success: true };
        } catch (error) {
            logger.error('Refund failed', error);
            throw error;
        }
    }

    /**
     * Get transaction history for a user
     */
    async getTransactionHistory(userId, limit) {
        try {
            return await paymentRepository.findTransactionsByUser(userId, limit);
        } catch (error) {
            logger.error('Get transaction history failed', error);
            throw error;
        }
    }

    /**
     * Get escrow details
     */
    async getEscrowDetails(userId, escrowId) {
        try {
            const escrow = await paymentRepository.findEscrowById(escrowId);
            if (!escrow) throw new Error('Escrow not found');

            // Verify user has access (either business or creator)
            if (escrow.collaboration.business_id !== userId && escrow.collaboration.creator_id !== userId) {
                throw new Error('Access denied');
            }

            return escrow;
        } catch (error) {
            logger.error('Get escrow details failed', error);
            throw error;
        }
    }

    /**
     * Get payout methods for a creator
     */
    async getPayoutMethods(creatorId) {
        try {
            return await paymentRepository.getPayoutMethods(creatorId);
        } catch (error) {
            logger.error('Get payout methods failed', error);
            throw error;
        }
    }

    /**
     * Add a payout method
     */
    async addPayoutMethod(creatorId, type, details) {
        try {
            const data = await paymentRepository.addPayoutMethod({
                creator_id: creatorId,
                type,
                details,
                is_default: false
            });

            logger.info('Payout method added', { creatorId, type });
            return data;
        } catch (error) {
            logger.error('Add payout method failed', error);
            throw error;
        }
    }

    /**
     * Process gateway webhooks
     */
    async processWebhook(provider, payload, signature) {
        try {
            // Simulated signature verification (Assuming security check passed in route)
            const eventType = payload.type;
            const data = payload.data?.object;

            logger.info(`Processing ${provider} webhook: ${eventType}`, { eventType });

            switch (eventType) {
                case 'payment_intent.succeeded':
                case 'payment.captured':
                    // Extract escrowId from metadata if available
                    const escrowId = data?.metadata?.escrow_id;
                    if (escrowId) {
                        await paymentRepository.updateEscrowStatus(escrowId, 'funded');
                        logger.info('Escrow funded via webhook', { escrowId });
                    }
                    break;

                case 'payment_intent.payment_failed':
                case 'payment.failed':
                    logger.warn('Payment failed via webhook', { data });
                    break;

                case 'charge.refunded':
                case 'refund.processed':
                    const refEscrowId = data?.metadata?.escrow_id;
                    if (refEscrowId) {
                        await paymentRepository.updateEscrowStatus(refEscrowId, 'refunded');
                        logger.info('Escrow marked as refunded via webhook', { refEscrowId });
                    }
                    break;

                default:
                    logger.info('Unhandled webhook event', { eventType });
            }

            return { success: true };
        } catch (error) {
            logger.error('Webhook processing failed', error);
            throw error;
        }
    }
}

export default new PaymentService();
