import { createClient } from '@supabase/supabase-js';
import { encrypt } from '../utils/encryption.js';

import INSTAGRAM from '../services/instagram.service.js';
import YOUTUBE from '../services/youtube.service.js';
import TIKTOK from '../services/tiktok.service.js';

const platformServices = {
    instagram: INSTAGRAM,
    youtube: YOUTUBE,
    tiktok: TIKTOK
};

// Initialize Supabase client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

class OAuthController {

    /**
     * GET /oauth/:platform
     * Generates the OAuth URL and redirects the user
     */
    async getAuthUrl(req, res, next) {
        try {
            const { platform } = req.params;
            const service = platformServices[platform];

            if (!service) {
                return res.status(400).json({ error: 'Unsupported platform' });
            }

            // Optional: You can pass a req.user.id in a state parameter to track who initiated auth
            // For now, let's assume standard redirect
            const authUrl = service.getAuthURL();

            // Can either send JSON back to client to redirect, or do a 302 redirect directly
            res.redirect(authUrl);
        } catch (error) {
            next(error);
        }
    }

    /**
     * GET /oauth/:platform/callback
     * Handles the callback from the OAuth provider
     */
    async handleCallback(req, res, next) {
        try {
            const { platform } = req.params;
            const { code, state, error: authError } = req.query;
            const userId = req.user ? req.user.id : "mock_user_uuid_from_middleware"; // Expecting Auth Middleware to provide user ID

            if (authError) {
                return res.status(400).json({ error: `Auth failed: ${authError}` });
            }

            const service = platformServices[platform];
            if (!service || !code) {
                return res.status(400).json({ error: 'Invalid platform or missing authorization code' });
            }

            // 1. Exchange code for access & refresh tokens
            const tokenData = await service.exchangeCodeForToken(code);

            // 2. Fetch platform profile to get the unique platform_user_id
            const profile = await service.fetchProfile(tokenData.access_token);

            // 3. Prevent duplicate connections or connecting to a different DEGO account
            const { data: existingCheck } = await supabase
                .from('influencer_platform_accounts')
                .select('id, user_id')
                .eq('platform', platform)
                .eq('platform_user_id', profile.platform_user_id)
                .single();

            if (existingCheck && existingCheck.user_id !== userId) {
                return res.status(409).json({ error: 'This social account is already connected to another DEGO user.' });
            }

            // 4. Save/Encrypt data to DB
            const dbData = {
                user_id: userId,
                platform: platform,
                platform_user_id: profile.platform_user_id,
                access_token: encrypt(tokenData.access_token),
                expires_at: tokenData.expires_at ? tokenData.expires_at.toISOString() : null
            };

            if (tokenData.refresh_token) {
                dbData.refresh_token = encrypt(tokenData.refresh_token);
            }

            // Upsert based on unique constraint (user_id + platform)
            const { error: dbError } = await supabase
                .from('influencer_platform_accounts')
                .upsert(dbData, { onConflict: 'user_id, platform' });

            if (dbError) throw dbError;

            // Optional: kickoff initial sync asynchronously
            // syncService.syncMetrics(userId, platform).catch(console.error);

            res.status(200).json({
                message: `${platform} connected successfully.`,
                profile: profile
            });

        } catch (error) {
            console.error('[OAuthController] Callback error:', error);
            next(error);
        }
    }
}

export default new OAuthController();
