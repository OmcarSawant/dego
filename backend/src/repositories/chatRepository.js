import { supabase } from '../config/database.js';

class ChatRepository {
    /**
     * Create a new chat thread
     * @param {Object} threadData
     * @returns {Promise<Object>}
     */
    async createThread(threadData) {
        const { data, error } = await supabase
            .from('chat_threads')
            .insert([threadData])
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    /**
     * Find thread by campaign and participants
     * @param {String} campaignId
     * @param {String} creatorId
     * @param {String} businessId
     * @param {String} viewerRole - The role of the person viewing the thread
     * @returns {Promise<Object|null>}
     */
    async findThread(campaignId, creatorId, businessId, viewerRole) {
        let query = supabase
            .from('chat_threads')
            .select(`
                *,
                campaign:campaigns(title),
                business:business_profiles(company_name, logo_url),
                creator:creator_profiles(display_name, avatar_url)
            `)
            .eq('creator_id', creatorId)
            .eq('business_id', businessId);

        if (campaignId) {
            query = query.eq('campaign_id', campaignId);
        } else {
            query = query.is('campaign_id', null);
        }

        const { data, error } = await query.single();
        if (error && error.code !== 'PGRST116') throw error;
        if (!data) return null;

        return this._transformThread(data, viewerRole);
    }

    /**
     * Internal helper to transform raw thread data and normalize participant info
     */
    _transformThread(thread, viewerRole) {
        const participantData = viewerRole === 'creator' ? thread.business : thread.creator;

        let participantName = 'User';
        let participantAvatar = null;

        if (participantData) {
            participantName = participantData.company_name || participantData.display_name || participantData.name || 'User';
            participantAvatar = participantData.logo_url || participantData.avatar_url;
        }

        return {
            ...thread,
            participant: {
                name: participantName,
                avatar_url: participantAvatar
            }
        };
    }

    /**
     * Get threads for a user
     * @param {String} userId
     * @param {String} role - 'creator' or 'business'
     * @returns {Promise<Array>}
     */
    async getUserThreads(userId, role) {
        const column = role === 'creator' ? 'creator_id' : 'business_id';
        const otherColumnProfile = role === 'creator'
            ? 'business:business_profiles(company_name, logo_url)'
            : 'creator:creator_profiles(display_name, avatar_url)';

        const { data, error } = await supabase
            .from('chat_threads')
            .select(`
                *,
                campaign:campaigns(title),
                ${otherColumnProfile}
            `)
            .eq(column, userId)
            .order('created_at', { ascending: false });

        if (error) throw error;

        // Transform results to have a unified 'participant' object
        return data.map(thread => this._transformThread(thread, role));
    }

    /**
     * Send message
     * @param {Object} messageData
     * @returns {Promise<Object>}
     */
    async createMessage(messageData) {
        const { data, error } = await supabase
            .from('chat_messages')
            .insert([messageData])
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    /**
     * Get messages in a thread
     * @param {String} threadId
     * @param {Object} pagination
     * @returns {Promise<Array>}
     */
    async getThreadMessages(threadId, { limit = 50, offset = 0 } = {}) {
        const { data, error } = await supabase
            .from('chat_messages')
            .select('*')
            .eq('thread_id', threadId)
            .order('created_at', { ascending: false })
            .range(offset, offset + limit - 1);

        if (error) throw error;
        return data;
    }
    /**
     * Find thread by ID
     * @param {String} id
     * @param {String} viewerRole
     * @returns {Promise<Object|null>}
     */
    async findById(id, viewerRole) {
        const { data, error } = await supabase
            .from('chat_threads')
            .select(`
                *,
                campaign:campaigns(title),
                business:business_profiles(company_name, logo_url),
                creator:creator_profiles(display_name, avatar_url)
            `)
            .eq('id', id)
            .single();

        if (error && error.code !== 'PGRST116') throw error;
        if (!data) return null;

        return this._transformThread(data, viewerRole);
    }

    /**
     * Mark messages in a thread as read for a specific recipient
     */
    async markMessagesAsRead(threadId, readerId) {
        const { error } = await supabase
            .from('chat_messages')
            .update({ is_read: true })
            .eq('thread_id', threadId)
            .neq('sender_id', readerId)
            .eq('is_read', false);

        if (error) throw error;
        return true;
    }
}

export default new ChatRepository();
