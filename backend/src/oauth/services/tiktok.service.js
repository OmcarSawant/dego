/**
 * TikTok Service
 * Placeholder implementation for the TikTok Marketing / Graph API
 */
class TikTokService {
    getAuthURL() {
        const clientKey = process.env.TIKTOK_CLIENT_KEY;
        const redirectUri = process.env.OAUTH_REDIRECT_URI_TIKTOK;
        // Using csrf state token in real code
        return `https://www.tiktok.com/v2/auth/authorize/?client_key=${clientKey}&response_type=code&scope=user.info.basic,video.list&redirect_uri=${redirectUri}&state=xyz`;
    }

    async exchangeCodeForToken(code) {
        // Mock Implementation
        console.log(`[TikTok] Exchanging code: ${code}`);
        return {
            access_token: "mock_tiktok_access_token_123",
            refresh_token: "mock_tiktok_refresh_token_456",
            expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000), // ~24 hours
        };
    }

    async refreshAccessToken(refreshToken) {
        // Mock Implementation
        console.log(`[TikTok] Refreshing token with refresh_token: ${refreshToken}`);
        return {
            access_token: "mock_tiktok_refreshed_access_token",
            expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000), // ~24 hours
        };
    }

    async fetchProfile(accessToken) {
        // Mock Implementation
        console.log(`[TikTok] Fetching profile with token...`);
        return {
            platform_user_id: "tiktok_user_00112233",
            username: "mock_influencer_tiktok",
            name: "Mock Influencer TT"
        };
    }

    async fetchMetrics(accessToken, platformUserId) {
        // Mock Implementation
        console.log(`[TikTok] Fetching metrics for user: ${platformUserId}`);
        return {
            followers: 2500000,
            avg_views: 800000,
            avg_likes: 95000,
            avg_comments: 4200
        };
    }
}

export default new TikTokService();
