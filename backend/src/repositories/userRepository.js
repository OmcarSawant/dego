import { supabase, supabaseAdmin } from '../config/database.js';
import User from '../models/User.js';

/**
 * User repository - Data access layer for users table
 */
class UserRepository {
    /**
     * Find user by ID
     * @param {String} id - User ID
     * @returns {Promise<User|null>}
     */
    async findById(id) {
        const { data, error } = await supabase
            .from('users')
            .select('*')
            .eq('id', id)
            .neq('status', 'deleted')
            .single();

        if (error || !data) return null;
        return new User(data);
    }

    /**
     * Find user by email
     * @param {String} email
     * @returns {Promise<User|null>}
     */
    async findByEmail(email) {
        const { data, error } = await supabase
            .from('users')
            .select('*')
            .eq('email', email)
            .neq('status', 'deleted')
            .single();

        if (error || !data) return null;
        return new User(data);
    }

    /**
     * Create new user
     * @param {Object} userData - User data
     * @returns {Promise<User>}
     */
    async create(userData) {
        const { data, error } = await supabase
            .from('users')
            .insert([userData])
            .select()
            .single();

        if (error) throw error;
        return new User(data);
    }

    /**
     * Update user
     * @param {String} id - User ID
     * @param {Object} updates - Fields to update
     * @returns {Promise<User>}
     */
    async update(id, updates) {
        const { data, error } = await supabase
            .from('users')
            .update(updates)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return new User(data);
    }

    /**
     * Soft delete user (set status to deleted)
     * @param {String} id - User ID
     * @returns {Promise<Boolean>}
     */
    async delete(id) {
        const { error } = await supabase
            .from('users')
            .update({ status: 'deleted' })
            .eq('id', id);

        if (error) throw error;
        return true;
    }

    /**
     * Find users by role
     * @param {String} role
     * @returns {Promise<User[]>}
     */
    async findByRole(role) {
        const { data, error } = await supabase
            .from('users')
            .select('*')
            .eq('primary_role', role)
            .neq('status', 'deleted');

        if (error) throw error;
        return data.map(user => new User(user));
    }

    /**
     * Save refresh token in sessions table
     * @param {String} userId
     * @param {String} token
     * @param {Date} expiresAt
     * @returns {Promise<Object>}
     */
    async saveRefreshToken(userId, token, expiresAt) {
        const { data, error } = await supabase
            .from('sessions')
            .insert([{
                user_id: userId,
                refresh_token: token,
                expires_at: expiresAt.toISOString()
            }])
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    /**
     * Find refresh token in sessions table
     * @param {String} token
     * @returns {Promise<Object|null>}
     */
    async findRefreshToken(token) {
        const { data, error } = await supabase
            .from('sessions')
            .select('*')
            .eq('refresh_token', token)
            .single();

        if (error || !data) return null;
        return data;
    }

    /**
     * Revoke refresh token (delete from sessions)
     * @param {String} token
     * @returns {Promise<void>}
     */
    async revokeRefreshToken(token) {
        await supabase
            .from('sessions')
            .delete()
            .eq('refresh_token', token);
    }

    /**
     * Revoke all user's refresh tokens
     * @param {String} userId
     * @returns {Promise<void>}
     */
    async revokeAllUserTokens(userId) {
        await supabase
            .from('sessions')
            .delete()
            .eq('user_id', userId);
    }
    /**
     * Find all users with pagination (Admin)
     */
    async findAll(offset = 0, limit = 20) {
        const { data, error, count } = await supabase
            .from('users')
            .select('*', { count: 'exact' })
            .neq('status', 'deleted')
            .range(offset, offset + limit - 1)
            .order('created_at', { ascending: false });

        if (error) throw error;
        return {
            users: data.map(user => new User(user)),
            total: count
        };
    }
    /**
     * Create a user token
     */
    async createToken(userId, token, type, expiresAt) {
        const { data, error } = await supabase
            .from('user_tokens')
            .insert([{
                user_id: userId,
                token,
                type,
                expires_at: expiresAt.toISOString()
            }])
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    /**
     * Find token by value and type
     */
    async findToken(token, type) {
        const { data, error } = await supabase
            .from('user_tokens')
            .select('*')
            .eq('token', token)
            .eq('type', type)
            .single();

        if (error || !data) return null;
        return data;
    }

    /**
     * Delete token
     */
    async deleteToken(id) {
        await supabase
            .from('user_tokens')
            .delete()
            .eq('id', id);
    }

    /**
     * Delete all tokens of a type for a user
     */
    async deleteUserTokens(userId, type) {
        await supabase
            .from('user_tokens')
            .delete()
            .eq('user_id', userId)
            .eq('type', type);
    }
}

export default new UserRepository();
