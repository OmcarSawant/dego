import api from '../api';

export interface Campaign {
    id: string;
    title: string;
    budget: number;
    status: 'active' | 'draft' | 'completed' | 'live';
    applicants: number;
    deadline: string;
    description: string;
}

export const businessService = {
    getCampaigns: async (): Promise<Campaign[]> => {
        const response = await api.get('/business/campaign/my-campaigns');
        console.log('[BusinessService] Raw campaigns response:', response.data);
        return response.data.data.map((item: any) => ({
            id: item.id,
            title: item.title,
            budget: Number(item.budget_min || 0),
            status: item.status,
            applicants: item.applicationCount || 0,
            deadline: item.deadline || (item.created_at ? new Date(item.created_at).toLocaleDateString() : 'N/A'),
            description: item.description || ''
        }));
    },

    getProfile: async (): Promise<any> => {
        const response = await api.get('/business/profile');
        return response.data.data;
    },

    getCampaignById: async (id: string): Promise<any> => {
        const response = await api.get(`/business/campaign/${id}`);
        const item = response.data.data;
        if (!item) return null;

        return {
            ...item,
            budget: Number(item.budget_min || 0),
            deadline: item.deadline || (item.created_at ? new Date(item.created_at).toLocaleDateString() : 'N/A')
        };
    },

    getStats: async () => {
        const response = await api.get('/business/analytics/spend-summary');
        const data = response.data.data;
        return {
            activeCampaigns: data.campaignCount || 0,
            totalSpent: data.totalSpent || 0,
            totalCreators: 0, // Backend doesn't provide this yet
            avgEngagement: '0%', // Backend doesn't provide this yet
        };
    },

    searchCreators: async (query: string, niche: string): Promise<any[]> => {
        const response = await api.get('/search/global', {
            params: { q: query, niche: niche === 'All Industries' ? undefined : niche }
        });
        return response.data.data.creators || [];
    },

    getSavedCreators: async (): Promise<any[]> => {
        const response = await api.get('/business/discover/saved-creators');
        return response.data.data || [];
    },

    getInvoices: async (): Promise<any[]> => {
        const response = await api.get('/business/payments/invoices');
        return response.data.data || [];
    },

    createCampaign: async (data: any): Promise<any> => {
        const payload = {
            title: data.title,
            description: data.description,
            budgetMin: parseFloat(data.budget),
            budgetMax: parseFloat(data.budget),
            deadline: data.deadline,
            targetEngagement: parseFloat(data.targetEngagement || '5.0'),
            niche: data.category,
            deliverables: data.deliverables
        };
        const response = await api.post('/business/campaign/create', payload);
        return response.data.data;
    },

    updateCampaign: async (id: string, data: any): Promise<any> => {
        const response = await api.patch(`/business/campaign/${id}`, data);
        return response.data.data;
    },

    addDeliverable: async (campaignId: string, data: any): Promise<any> => {
        const response = await api.post(`/business/campaign/${campaignId}/deliverable`, data);
        return response.data.data;
    },

    inviteCreator: async (campaignId: string, creatorId: string): Promise<any> => {
        const response = await api.post('/business/campaign-management/invite-creator', {
            campaignId,
            creatorId
        });
        return response.data.data;
    },

    acceptCreator: async (applicationId: string): Promise<any> => {
        const response = await api.post('/business/campaign-management/accept-creator', {
            applicationId
        });
        return response.data.data;
    },

    rejectCreator: async (applicationId: string): Promise<any> => {
        const response = await api.post('/business/campaign-management/reject-creator', {
            applicationId
        });
        return response.data.data;
    },

    updateProfile: async (data: any): Promise<any> => {
        const response = await api.patch('/business/profile/edit', data);
        return response.data.data;
    },

    uploadLogo: async (file: File): Promise<string> => {
        const formData = new FormData();
        formData.append('logo', file);
        const response = await api.post('/business/profile/upload-logo', formData, {
            headers: { 'Content-Type': undefined }
        });
        return response.data.data.logoUrl;
    },

    uploadCover: async (file: File): Promise<string> => {
        const formData = new FormData();
        formData.append('cover', file);
        const response = await api.post('/business/profile/upload-cover', formData, {
            headers: { 'Content-Type': undefined }
        });
        return response.data.data.coverUrl;
    },

    getApplicationStatuses: async (applicationIds: string[]): Promise<any[]> => {
        const response = await api.post('/business/campaign-management/application-statuses', {
            applicationIds
        });
        return response.data.data || [];
    },

    getAnalyticsReport: async (): Promise<any> => {
        const response = await api.get('/business/analytics/full-report');
        return response.data.data;
    },

    getCampaignPerformance: async (campaignId: string): Promise<any> => {
        const response = await api.get('/business/analytics/campaign-performance', {
            params: { campaignId }
        });
        return response.data.data;
    },

    getCollaborations: async (): Promise<any[]> => {
        const response = await api.get('/business/collaborations');
        return response.data.data || [];
    },

    releasePayment: async (escrowId: string, creatorId: string): Promise<any> => {
        const response = await api.post('/business/payments/release-payment', {
            escrowId,
            creatorId
        });
        return response.data.data;
    },

    escrowDeposit: async (collaborationId: string, amount: number): Promise<any> => {
        const response = await api.post('/business/payments/escrow-deposit', {
            collaborationId,
            amount
        });
        return response.data.data;
    },

    refundPayment: async (escrowId: string, reason?: string): Promise<any> => {
        const response = await api.post('/business/payments/refund', { escrowId, reason });
        return response.data.data;
    },

    deleteCampaign: async (id: string): Promise<void> => {
        await api.delete(`/business/campaign/${id}`);
    },

    saveCreator: async (creatorId: string): Promise<any> => {
        const response = await api.post('/business/discover/save-creator', { creatorId });
        return response.data.data;
    },

    getDiscoverFilters: async (): Promise<any> => {
        const response = await api.get('/business/discover/filters');
        return response.data.data || { niches: [], platforms: [], followerRanges: [] };
    },

    getCreatorPerformance: async (): Promise<any[]> => {
        const response = await api.get('/business/analytics/creator-performance');
        return response.data.data || [];
    },

    getCrmCreators: async (): Promise<any[]> => {
        const response = await api.get('/business/crm/creators');
        return response.data.data || [];
    },

    updateCrmCreator: async (creatorId: string, updates: { notes?: string; status?: string; rating?: number }): Promise<any> => {
        const response = await api.patch(`/business/crm/creators/${creatorId}`, updates);
        return response.data.data;
    },

    getPaymentMethods: async (): Promise<any[]> => {
        const response = await api.get('/business/payments/methods');
        return response.data.data || [];
    },

    addPaymentMethod: async (methodData: any): Promise<any> => {
        const response = await api.post('/business/payments/methods', methodData);
        return response.data.data;
    },

    removePaymentMethod: async (id: string): Promise<void> => {
        await api.delete(`/business/payments/methods/${id}`);
    },

    setDefaultPaymentMethod: async (id: string): Promise<void> => {
        await api.patch(`/business/payments/methods/${id}/default`);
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
};
