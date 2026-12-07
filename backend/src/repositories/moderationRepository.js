import { supabase } from '../config/database.js';

class ModerationRepository {
    /**
     * Create a new report
     */
    async createReport(reportData) {
        const { data, error } = await supabase
            .from('reports')
            .insert([reportData])
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    /**
     * Get all reports
     */
    async findAll(offset = 0, limit = 20, status = null) {
        let query = supabase
            .from('reports')
            .select('*', { count: 'exact' });

        if (status) {
            query = query.eq('status', status);
        }

        const { data, count, error } = await query
            .order('created_at', { ascending: false })
            .range(offset, offset + limit - 1);

        if (error) throw error;
        return { reports: data, total: count };
    }

    /**
     * Get report by ID
     */
    async findById(id) {
        const { data, error } = await supabase
            .from('reports')
            .select('*')
            .eq('id', id)
            .single();

        if (error && error.code !== 'PGRST116') throw error;
        return data;
    }

    /**
     * Update report status
     */
    async updateStatus(id, status, resolutionNotes = null) {
        const { data, error } = await supabase
            .from('reports')
            .update({ status, resolution_notes: resolutionNotes, resolved_at: new Date() })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    }
}

export default new ModerationRepository();
