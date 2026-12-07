import { supabase } from '../config/database.js';

class NotificationRepository {
    /**
     * Create notification
     */
    async create(notificationData) {
        const { data, error } = await supabase
            .from('notifications')
            .insert([notificationData])
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    /**
     * Get user notifications
     */
    async findByUserId(userId, { limit = 20, offset = 0 } = {}) {
        const { data, error } = await supabase
            .from('notifications')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false })
            .range(offset, offset + limit - 1);

        if (error) throw error;
        return data;
    }

    /**
     * Mark notification as read
     */
    async markAsRead(id, userId) {
        const { error } = await supabase
            .from('notifications')
            .update({ is_read: true })
            .eq('id', id)
            .eq('user_id', userId);

        if (error) throw error;
        return true;
    }

    /**
     * Mark all as read
     */
    async markAllAsRead(userId) {
        const { error } = await supabase
            .from('notifications')
            .update({ is_read: true })
            .eq('user_id', userId);

        if (error) throw error;
        return true;
    }

    /**
     * Mark thread notifications as read
     */
    async markThreadNotificationsAsRead(userId, threadId) {
        const { error } = await supabase
            .from('notifications')
            .update({ is_read: true })
            .eq('user_id', userId)
            .eq('type', 'message')
            .contains('payload', { threadId });

        if (error) throw error;
        return true;
    }

    /**
     * Save push subscription
     */
    async savePushSubscription(userId, subscription) {
        const { data, error } = await supabase
            .from('push_subscriptions')
            .upsert({ user_id: userId, subscription })
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    /**
     * Remove push subscription
     */
    async removePushSubscription(userId, subscription) {
        const { error } = await supabase
            .from('push_subscriptions')
            .delete()
            .eq('user_id', userId)
            .eq('subscription', JSON.stringify(subscription));

        if (error) throw error;
        return true;
    }
}

export default new NotificationRepository();
