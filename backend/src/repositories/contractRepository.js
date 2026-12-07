import { supabase } from '../config/database.js';

class ContractRepository {
    /**
     * Create a new contract
     * @param {Object} contractData
     * @returns {Promise<Object>}
     */
    async create(contractData) {
        const { data, error } = await supabase
            .from('contracts')
            .insert([contractData])
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    /**
     * Get contract by ID
     * @param {String} id
     * @returns {Promise<Object|null>}
     */
    async findById(id) {
        const { data, error } = await supabase
            .from('contracts')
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
     * Update contract
     * @param {String} id
     * @param {Object} updates
     * @returns {Promise<Object>}
     */
    async update(id, updates) {
        const { data, error } = await supabase
            .from('contracts')
            .update(updates)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    /**
     * Get contract by collaboration ID
     * @param {String} collaborationId
     * @returns {Promise<Object|null>}
     */
    async findByCollaborationId(collaborationId) {
        const { data, error } = await supabase
            .from('contracts')
            .select('*')
            .eq('collaboration_id', collaborationId)
            .single();

        if (error && error.code !== 'PGRST116') throw error;
        return data;
    }

    /**
     * Get contract templates (placeholder for now)
     */
    async getTemplates() {
        // In a real app, this would query a 'contract_templates' table
        return [
            { id: 'standard', name: 'Standard Collaboration Agreement', content: '...' },
            { id: 'long_term', name: 'Long-term Partnership Agreement', content: '...' }
        ];
    }
}

export default new ContractRepository();
