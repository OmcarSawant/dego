import api from '../api';

export interface Deliverable {
    id: string;
    campaign_id: string;
    creator_id: string;
    type: string;
    status: 'active' | 'submitted' | 'revision' | 'completed' | 'cancelled';
    deliverable_url?: string;
    due_date?: string;
    submitted_at?: string;
    campaign?: { title: string };
    creator?: { name: string; display_name?: string };
}

export const collaborationService = {
    getActiveCollaborations: async (): Promise<Deliverable[]> => {
        const response = await api.get('/creator/collabs/active');
        return response.data.data || [];
    },

    getBusinessCollaborations: async (): Promise<Deliverable[]> => {
        const response = await api.get('/business/campaign/my-campaigns');
        // This might need more specific parsing if collaborations are nested
        return response.data.data || [];
    },

    submitContent: async (collaborationId: string, contentUrl: string) => {
        const response = await api.post('/creator/collabs/submit-content', {
            collaborationId,
            contentUrl
        });
        return response.data.data;
    },

    markComplete: async (collaborationId: string) => {
        const response = await api.post('/creator/collabs/mark-complete', {
            collaborationId
        });
        return response.data.data;
    }
};
