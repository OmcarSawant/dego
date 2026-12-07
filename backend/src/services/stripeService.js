import Stripe from 'stripe';
import logger from '../utils/logger.js';
import paymentRepository from '../repositories/paymentRepository.js';

class StripeService {
    constructor() {
        this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder', {
            apiVersion: '2023-10-16', // Use the latest API version or your account's default
        });

        // Fee configuration (e.g., DEGO takes 10% platform fee)
        this.platformFeePercentage = 0.10;
    }

    /**
     * Step 1: Business funds a campaign (Escrow via PaymentIntent)
     * Creates a PaymentIntent to hold the funds on Stripe's side
     */
    async createEscrowPaymentIntent(businessId, amount, collaborationId) {
        try {
            // Payment intents work in smallest currency unit (cents for USD)
            const amountInCents = Math.round(amount * 100);

            const paymentIntent = await this.stripe.paymentIntents.create({
                amount: amountInCents,
                currency: 'usd',
                payment_method_types: ['card'],
                capture_method: 'automatic', // Or 'manual' if you want to hold authorization until completion
                metadata: {
                    businessId: businessId.toString(),
                    collaborationId: collaborationId.toString(),
                    type: 'escrow_deposit'
                }
            });

            logger.info(`Stripe Escrow created for collab ${collaborationId}`);
            return {
                clientSecret: paymentIntent.client_secret,
                paymentIntentId: paymentIntent.id,
                amount: amount
            };
        } catch (error) {
            logger.error('Error creating Stripe Escrow PaymentIntent', error);
            throw error;
        }
    }

    /**
     * Step 2: Creator Connect (Onboarding)
     * Create a Stripe Express account so the creator can receive payouts
     */
    async createCreatorConnectAccount(creatorId, email) {
        try {
            const account = await this.stripe.accounts.create({
                type: 'express',
                country: 'US', // Adjust based on supported regions
                email: email,
                capabilities: {
                    transfers: { requested: true },
                },
                metadata: { creatorId: creatorId.toString() }
            });

            // Need to generate an onboarding link for the creator to complete KYC
            const accountLink = await this.stripe.accountLinks.create({
                account: account.id,
                refresh_url: `${process.env.FRONTEND_URL}/creator/wallet/onboarding/refresh`,
                return_url: `${process.env.FRONTEND_URL}/creator/wallet`,
                type: 'account_onboarding',
            });

            logger.info(`Created Stripe Connect account for creator ${creatorId}`);
            return { accountId: account.id, onboardingUrl: accountLink.url };
        } catch (error) {
            logger.error('Error creating Connect account', error);
            throw error;
        }
    }

    /**
     * Step 3: Release Escrow (Payout to Creator via Transfer)
     * Assuming DEGO collected the payment onto its balance, now transferring to the Connected account
     */
    async releaseFundsToCreator(amount, connectedAccountId, collaborationId) {
        try {
            const platformFee = amount * this.platformFeePercentage;
            const payoutAmount = amount - platformFee;
            const payoutInCents = Math.round(payoutAmount * 100);

            const transfer = await this.stripe.transfers.create({
                amount: payoutInCents,
                currency: 'usd',
                destination: connectedAccountId,
                metadata: {
                    collaborationId: collaborationId.toString(),
                    type: 'escrow_release'
                }
            });

            logger.info(`Stripe Transfer sent to account ${connectedAccountId} for collab ${collaborationId}`);
            return transfer;
        } catch (error) {
            logger.error('Error releasing funds to creator', error);
            throw error;
        }
    }

    /**
     * Refund Escrow back to Business
     */
    async refundEscrowPayment(paymentIntentId, reason) {
        try {
            const refund = await this.stripe.refunds.create({
                payment_intent: paymentIntentId,
                reason: 'requested_by_customer', // Or 'duplicate', 'fraudulent'
                metadata: { reason }
            });
            logger.info(`Refunded PaymentIntent ${paymentIntentId}`);
            return refund;
        } catch (error) {
            logger.error('Error refunding Stripe payment', error);
            throw error;
        }
    }

    /**
     * Handle Async Stripe Webhooks
     */
    async handleWebhookEvent(rawBody, signature, webhookSecret) {
        try {
            // Verify signature
            const event = this.stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
            logger.info(`Stripe Webhook received: ${event.type}`);

            switch (event.type) {
                case 'payment_intent.succeeded':
                    const paymentIntent = event.data.object;
                    const collabId = paymentIntent.metadata.collaborationId;

                    // Example: update internal DB to mark escrow as funded
                    if (collabId) {
                        logger.info(`Marking Escrow for collab ${collabId} as funded.`);
                        // await paymentRepository.updateEscrowStatus(collabId, 'funded');
                    }
                    break;
                case 'charge.refunded':
                    const charge = event.data.object;
                    // Handle refund confirmed in DB
                    break;
                case 'account.updated':
                    const account = event.data.object;
                    // Handle KYC verification successful (charges_enabled / payouts_enabled = true)
                    if (account.payouts_enabled) {
                        logger.info(`Creator Connect account ${account.id} is now verified and ready for payouts.`);
                    }
                    break;
                default:
                    logger.info(`Unhandled Stripe event type ${event.type}`);
            }

            return event;
        } catch (error) {
            logger.error('Stripe Webhook Signature Verification Failed', error);
            throw error;
        }
    }
}

export default new StripeService();
