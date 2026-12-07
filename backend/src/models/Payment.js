/**
 * Payment model
 */
class Payment {
    constructor(data) {
        this.id = data.id;
        this.contractId = data.contract_id;
        this.campaignId = data.campaign_id;
        this.businessId = data.business_id;
        this.influencerId = data.influencer_id;
        this.amount = data.amount;
        this.currency = data.currency;
        this.paymentStatus = data.payment_status;
        this.paymentGateway = data.payment_gateway;
        this.gatewayTransactionId = data.gateway_transaction_id;
        this.fundedAt = data.funded_at;
        this.releasedAt = data.released_at;
        this.refundedAt = data.refunded_at;
        this.refundReason = data.refund_reason;
        this.createdAt = data.created_at;
        this.updatedAt = data.updated_at;
    }

    /**
     * Convert to JSON
     */
    toJSON() {
        return {
            id: this.id,
            contractId: this.contractId,
            campaignId: this.campaignId,
            businessId: this.businessId,
            influencerId: this.influencerId,
            amount: this.amount,
            currency: this.currency,
            paymentStatus: this.paymentStatus,
            paymentGateway: this.paymentGateway,
            gatewayTransactionId: this.gatewayTransactionId,
            fundedAt: this.fundedAt,
            releasedAt: this.releasedAt,
            refundedAt: this.refundedAt,
            refundReason: this.refundReason,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt
        };
    }
}

export default Payment;
