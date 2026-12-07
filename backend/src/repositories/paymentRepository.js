import { supabase } from '../config/database.js';

class PaymentRepository {
    /**
     * Create escrow record
     * @param {Object} escrowData
     * @returns {Promise<Object>}
     */
    async createEscrow(escrowData) {
        const { data, error } = await supabase
            .from('escrows')
            .insert([escrowData])
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    /**
     * Update escrow status
     * @param {String} id
     * @param {String} status
     * @returns {Promise<Object>}
     */
    async updateEscrowStatus(id, status) {
        const { data, error } = await supabase
            .from('escrows')
            .update({ status })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    /**
     * Log transaction
     * @param {Object} transactionData
     * @returns {Promise<Object>}
     */
    async createTransaction(transactionData) {
        const { data, error } = await supabase
            .from('transactions')
            .insert([transactionData])
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    /**
     * Update creator wallet balance
     * @param {String} creatorId
     * @param {Number} amount - Amount to add (positive) or subtract (negative)
     * @param {Boolean} isPending - Whether to update balance or pending_balance
     */
    async updateWallet(creatorId, amount, isPending = false) {
        const column = isPending ? 'pending_balance' : 'balance';

        // Using RPC for atomic increment
        const { error } = await supabase.rpc('increment_wallet_balance', {
            row_id: creatorId,
            column_name: column,
            increment_by: amount
        });

        if (error) throw error;
    }

    /**
     * Create withdrawal request
     * @param {Object} withdrawalData
     * @returns {Promise<Object>}
     */
    async createWithdrawal(withdrawalData) {
        const { data, error } = await supabase
            .from('withdrawals')
            .insert([withdrawalData])
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    /**
     * Get escrow by ID
     */
    async findEscrowById(id) {
        const { data, error } = await supabase
            .from('escrows')
            .select(`
                *,
                collaboration:collaborations(
                    *,
                    campaign:campaigns(*),
                    creator:creator_profiles(*),
                    business:business_profiles(*)
                )
            `)
            .eq('id', id)
            .single();

        if (error && error.code !== 'PGRST116') throw error;
        return data;
    }

    /**
     * Find transactions for a user
     */
    async findTransactionsByUser(userId, limit = 20) {
        const { data, error } = await supabase
            .from('transactions')
            .select('*')
            .or(`from_user_id.eq.${userId},to_user_id.eq.${userId}`)
            .order('created_at', { ascending: false })
            .limit(limit);

        if (error) throw error;
        return data;
    }

    /**
     * Get all transactions (admin use)
     */
    async findAll(offset = 0, limit = 20) {
        const { data, count, error } = await supabase
            .from('transactions')
            .select('*', { count: 'exact' })
            .order('created_at', { ascending: false })
            .range(offset, offset + limit - 1);

        if (error) throw error;
        return { transactions: data, total: count };
    }

    /**
     * Get payout methods for a creator
     * @param {String} creatorId
     */
    async getPayoutMethods(creatorId) {
        const { data, error } = await supabase
            .from('payout_methods')
            .select('*')
            .eq('creator_id', creatorId);

        if (error) throw error;
        return data;
    }

    /**
     * Add a payout method
     * @param {Object} payoutData
     */
    async addPayoutMethod(payoutData) {
        const { data, error } = await supabase
            .from('payout_methods')
            .insert([payoutData])
            .select()
            .single();

        if (error) throw error;
        return data;
    }
}

export default new PaymentRepository();
