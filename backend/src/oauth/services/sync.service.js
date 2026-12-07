import { createClient } from '@supabase/supabase-js';
import { decrypt, encrypt, isTokenExpired } from '../utils/encryption.js';

// Mapped services for dynamic access
import INSTAGRAM from './instagram.service.js';
import YOUTUBE from './youtube.service.js';
import TIKTOK from './tiktok.service.js';

const platformServices = {
    instagram: INSTAGRAM,
    youtube: YOUTUBE,
    tiktok: TIKTOK
};

// Initialize Supabase client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

class SyncService {

    /**
     * Executes the daily metrics sync for a specific user and platform
     * Can be invoked by a cron job or manual trigger.
     * @param {string} userId - UUID of DEGO user
     * @param {string} platform - 'instagram', 'youtube', or 'tiktok'
     */
    async syncMetrics(userId, platform) {
        try {
            console.log(`[SyncService] Starting metrics sync for User: ${userId}, Platform: ${platform}`);

            // 1. Fetch connected platform account
            const { data: account, error: accountError } = await supabase
                .from('influencer_platform_accounts')
                .select('*')
                .eq('user_id', userId)
                .eq('platform', platform)
                .single();

            if (accountError || !account) {
                console.error(`[SyncService] No connected ${platform} account found for User: ${userId}`);
                return null;
            }

            let accessToken = decrypt(account.access_token);
            const refreshToken = account.refresh_token ? decrypt(account.refresh_token) : null;
            const service = platformServices[platform];

            // 2. Check token expiry and refresh if needed
            if (account.expires_at && isTokenExpired(account.expires_at)) {
                console.log(`[SyncService] Token expired for ${platform}. Refreshing...`);
                if (!refreshToken && platform !== 'instagram') {
                    throw new Error(`Cannot refresh token, no refresh_token available for ${platform}`);
                }

                // In Instagram's case, sometimes you just ping a different endpoint to extend the long-lived token
                const refreshed = await service.refreshAccessToken(refreshToken || accessToken);

                accessToken = refreshed.access_token;

                // Update DB with new encrypted tokens
                const updates = {
                    access_token: encrypt(refreshed.access_token),
                    expires_at: refreshed.expires_at.toISOString()
                };

                if (refreshed.refresh_token) {
                    updates.refresh_token = encrypt(refreshed.refresh_token);
                }

                await supabase
                    .from('influencer_platform_accounts')
                    .update(updates)
                    .eq('id', account.id);

                console.log(`[SyncService] Token refreshed & saved.`);
            }

            // 3. Fetch latest metrics using valid token
            const metrics = await service.fetchMetrics(accessToken, account.platform_user_id);

            // 4. Calculate engagement rate
            // ER = ((Avg Likes + Avg Comments) / Followers) * 100 for percentage visualization (saving as float)
            let engagementRate = 0.0;
            if (metrics.followers > 0) {
                engagementRate = ((metrics.avg_likes + metrics.avg_comments) / metrics.followers);
            }

            // 5. Insert daily snapshot
            const snapshotDate = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

            const snapshotData = {
                user_id: userId,
                platform: platform,
                followers: metrics.followers,
                avg_views: metrics.avg_views,
                avg_likes: metrics.avg_likes,
                avg_comments: metrics.avg_comments,
                engagement_rate: engagementRate,
                snapshot_date: snapshotDate
            };

            // Using upsert in case sync runs multiple times a day
            const { data: snapshot, error: snapshotError } = await supabase
                .from('influencer_metrics_snapshot')
                .upsert(snapshotData, {
                    onConflict: 'user_id, platform, snapshot_date'
                })
                .select();

            if (snapshotError) throw snapshotError;

            console.log(`[SyncService] Successfully synced metrics for ${platform}.`);
            return snapshot;

        } catch (error) {
            console.error(`[SyncService] Error syncing metrics for User: ${userId} (${platform}):`, error);
            throw error;
        }
    }
}

export default new SyncService();
