import api from '../api';

export const socialService = {
    getSupportedPlatforms() {
        return ['Instagram', 'TikTok', 'YouTube', 'X'];
    },

    async getConnections(): Promise<any[]> {
        const response = await api.get('/oauth/connections');
        return response.data.data || [];
    },

    async getConnectUrl(platform: string): Promise<string | null> {
        const normalized = platform.toLowerCase();
        const response = await api.get(`/oauth/${normalized}/connect`);
        return response.data.url || response.data.data?.url || null;
    },

    async syncAccount(platform: string): Promise<any> {
        const normalized = platform.toLowerCase();
        const response = await api.post(`/oauth/${normalized}/sync`);
        return response.data.data || response.data;
    },

    async disconnectAccount(platform: string): Promise<void> {
        const normalized = platform.toLowerCase();
        await api.delete(`/oauth/${normalized}/disconnect`);
    },

    async verifySocial(platform: string, handle: string): Promise<any> {
        const response = await api.post('/verification/social-verification', { platform, handle });
        return response.data.data;
    },
};
