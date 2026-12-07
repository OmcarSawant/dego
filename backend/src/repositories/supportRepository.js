import { supabase } from '../config/database.js';

class SupportRepository {
    /**
     * Create a support ticket
     * @param {Object} ticketData
     * @returns {Promise<Object>}
     */
    async create(ticketData) {
        const { data, error } = await supabase
            .from('support_tickets')
            .insert([ticketData])
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    /**
     * Get ticket by ID
     * @param {String} id
     * @returns {Promise<Object|null>}
     */
    async findById(id) {
        const { data, error } = await supabase
            .from('support_tickets')
            .select('*')
            .eq('id', id)
            .single();

        if (error && error.code !== 'PGRST116') throw error;
        return data;
    }

    /**
     * Get tickets for a user
     * @param {String} userId
     * @returns {Promise<Array>}
     */
    async findByUser(userId) {
        const { data, error } = await supabase
            .from('support_tickets')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data;
    }

    /**
     * Update ticket status
     * @param {String} id
     * @param {String} status
     * @returns {Promise<Object>}
     */
    async updateStatus(id, status) {
        const { data, error } = await supabase
            .from('support_tickets')
            .update({ status, updated_at: new Date() })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    }
}

export default new SupportRepository();
