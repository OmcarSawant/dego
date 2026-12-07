import api from '../api';
import { useAuthStore } from '@/store/authStore';

export interface Deal {
    id: string;
    businessId: string;
    businessName: string;
    title: string;
    budget: number;
    category: string;
    deadline: string;
    status: 'open' | 'applied' | 'ongoing' | 'completed';
    description: string;
}

export const creatorService = {
    getAvailableDeals: async (): Promise<Deal[]> => {
        const response = await api.get('/creator/feed/fyp');
        // Map backend campaign format to frontend Deal format if necessary
        // Assuming backend returns an array of campaigns in data.data
        return response.data.data.map((item: any) => ({
            id: item.id,
            businessId: item.business_id,
            businessName: item.business?.company_name || 'Unknown Business',
            title: item.title,
            budget: Number(item.budget_min || item.budget || 0),
            category: item.category || 'General',
            deadline: item.deadline,
            status: item.status === 'live' ? 'open' : item.status,
            description: item.description
        }));
    },

    applyToDeal: async (campaignId: string, message?: string): Promise<any> => {
        const response = await api.post(`/creator/campaigns/apply/${campaignId}`, {
            message: message || 'I am interested in this campaign and would love to collaborate!'
        });
        return response.data.data;
    },

    getStats: async () => {
        const response = await api.get('/creator/analytics/performance');
        const data = response.data.data;
        return {
            activeDeals: data.collaborationCount || 0,
            pendingDeals: data.pendingEarnings || 0,
            totalEarnings: data.totalEarned || 0,
            engagementRate: '0%', // Backend doesn't provide this yet
        };
    },

    getContracts: async (): Promise<any[]> => {
        const response = await api.get('/creator/collabs/contracts');
        return response.data.data || [];
    },

    getProfile: async (id?: string): Promise<any> => {
        if (id === 'undefined' || id === 'null') {
            console.warn('[CreatorService] Attempted to fetch profile with invalid ID:', id);
            return null;
        }

        const user = useAuthStore.getState().user;
        const isBusiness = user?.role === 'business';

        let endpoint;
        if (id) {
            // If viewing someone else's profile, use role-specific discovery/public endpoints
            endpoint = isBusiness ? `/business/discover/creator/${id}` : `/creator/profile/${id}`;
        } else {
            // Viewing own profile
            endpoint = isBusiness ? '/business/profile' : '/creator/profile';
        }

        const response = await api.get(endpoint);
        return response.data.data;
    },

    acceptInvite: async (campaignId: string): Promise<any> => {
        const response = await api.post(`/creator/campaigns/accept-invite/${campaignId}`);
        return response.data.data;
    },

    rejectInvite: async (campaignId: string): Promise<any> => {
        const response = await api.post(`/creator/campaigns/reject-invite/${campaignId}`);
        return response.data.data;
    },

    updateProfile: async (data: any): Promise<any> => {
        const response = await api.patch('/creator/profile/edit', data);
        return response.data.data;
    },

    uploadAvatar: async (file: File): Promise<string> => {
        const formData = new FormData();
        formData.append('image', file);
        const response = await api.post('/creator/profile/upload-avatar', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data.data.avatarUrl;
    },

    uploadCover: async (file: File): Promise<string> => {
        const formData = new FormData();
        formData.append('image', file);
        const response = await api.post('/creator/profile/upload-cover', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data.data.coverUrl;
    },

    addPortfolioItem: async (data: any): Promise<any> => {
        const response = await api.post('/creator/profile/portfolio', data);
        return response.data.data;
    },

    deletePortfolioItem: async (id: string): Promise<any> => {
        const response = await api.delete(`/creator/profile/portfolio/${id}`);
        return response.data.data;
    },

    addSocialLink: async (data: any): Promise<any> => {
        const response = await api.post('/creator/profile/social-links', data);
        return response.data.data;
    },

    removeSocialLink: async (id: string): Promise<any> => {
        const response = await api.delete(`/creator/profile/social-links/${id}`);
        return response.data.data;
    },

    getApplicationStatuses: async (applicationIds: string[]): Promise<any[]> => {
        const response = await api.post('/creator/campaigns/application-statuses', {
            applicationIds
        });
        return response.data.data || [];
    },

    getWalletBalance: async (): Promise<any> => {
        const response = await api.get('/creator/wallet/balance');
        return response.data.data || { availableBalance: 0, pendingBalance: 0, totalEarned: 0 };
    },

    getWalletTransactions: async (): Promise<any[]> => {
        const response = await api.get('/creator/wallet/transactions');
        return response.data.data || [];
    },

    withdrawFunds: async (amount: number, payoutMethodId?: string): Promise<any> => {
        const response = await api.post('/creator/wallet/withdraw', { amount, payoutMethodId });
        return response.data.data;
    },

    getPayoutMethods: async (): Promise<any[]> => {
        const response = await api.get('/creator/wallet/payout-methods');
        return response.data.data || [];
    },

    addPayoutMethod: async (methodData: any): Promise<any> => {
        const response = await api.post('/creator/wallet/add-payout-method', methodData);
        return response.data.data;
    },

    getActiveCollaborations: async (): Promise<any[]> => {
        const response = await api.get('/creator/collabs/active');
        return response.data.data || [];
    },

    getCompletedCollaborations: async (): Promise<any[]> => {
        const response = await api.get('/creator/collabs/completed');
        return response.data.data || [];
    },

    getEngagementMetrics: async (): Promise<any> => {
        const response = await api.get('/creator/analytics/engagement-metrics');
        return response.data.data || {};
    },

    getCampaignInsights: async (): Promise<any> => {
        const response = await api.get('/creator/analytics/campaign-insights');
        return response.data.data || {};
    },

    getSettings: async (): Promise<any> => {
        const [account, notifications, security] = await Promise.all([
            api.get('/settings/account').then((r) => r.data.data).catch(() => ({})),
            api.get('/settings/notifications').then((r) => r.data.data).catch(() => ({})),
            api.get('/settings/security').then((r) => r.data.data).catch(() => ({})),
        ]);
        return { account, notifications, security };
    },

    updateNotificationSettings: async (prefs: any): Promise<any> => {
        const response = await api.patch('/settings/notifications', prefs);
        return response.data.data;
    },

    updateSecuritySettings: async (data: any): Promise<any> => {
        const response = await api.patch('/settings/security', data);
        return response.data.data;
    },
};
