import { supabase } from '../config/database.js';

class CollaborationRepository {
    /**
     * Create collaboration
     */
    async create(collabData) {
        const { data, error } = await supabase
            .from('collaborations')
            .insert([collabData])
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    /**
     * Get collaborations for creator
     */
    async findByCreator(creatorId, status = 'all') {
        let query = supabase
            .from('collaborations')
            .select(`
                *,
                campaign:campaigns(*),
                business:business_profiles(company_name)
            `)
            .eq('creator_id', creatorId);

        if (status !== 'all') {
            if (Array.isArray(status)) {
                query = query.in('status', status);
            } else {
                query = query.eq('status', status);
            }
        }

        const { data, error } = await query.order('created_at', { ascending: false });
        if (error) throw error;
        return data;
    }

    /**
     * Get collaborations for business
     */
    async findByBusiness(businessId, status = 'all') {
        let query = supabase
            .from('collaborations')
            .select(`
                *,
                campaign:campaigns(*),
                creator:creator_profiles(display_name)
            `)
            .eq('business_id', businessId);

        if (status !== 'all') {
            if (Array.isArray(status)) {
                query = query.in('status', status);
            } else {
                query = query.eq('status', status);
            }
        }

        const { data, error } = await query.order('created_at', { ascending: false });
        if (error) throw error;
        return data;
    }

    /**
     * Update collaboration status
     */
    async updateStatus(id, status, updates = {}) {
        const { data, error } = await supabase
            .from('collaborations')
            .update({ status, ...updates })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    /**
     * Get contracts
     */
    async getContracts(creatorId) {
        const { data, error } = await supabase
            .from('contracts')
            .select(`
                *,
                collaboration:collaborations(*)
            `)
            .eq('collaboration.creator_id', creatorId);

        if (error) throw error;
        return data;
    }
}

export default new CollaborationRepository();
