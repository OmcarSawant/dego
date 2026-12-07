import api from '../api';
import { useAuthStore } from '@/store/authStore';

export type ContractStatus = 'draft' | 'pending_signature' | 'signed' | 'expired' | 'pending' | 'terminated';
export type PartyType = 'brand' | 'creator' | 'platform';

export interface ContractParty {
    id: string;
    name: string;
    role: PartyType;
    email: string;
    signed: boolean;
    signedAt?: string;
}

export interface ContractClause {
    id: string;
    title: string;
    body: string;
    editable: boolean;
}

export interface Contract {
    id: string;
    title: string;
    campaignName: string;
    status: ContractStatus;
    createdAt: string;
    expiresAt: string;
    totalValue: number;
    terms?: string;
    parties: ContractParty[];
    clauses: ContractClause[];
}

function mapBackendContract(raw: any): Contract {
    const collab = raw.collaboration || {};
    const campaign = collab.campaign || {};
    return {
        id: raw.id,
        title: campaign.title ? `${campaign.title} Agreement` : 'Collaboration Agreement',
        campaignName: campaign.title || 'Campaign Collaboration',
        status: raw.status === 'pending' ? 'pending_signature' : (raw.status || 'pending_signature'),
        createdAt: raw.created_at || new Date().toISOString(),
        expiresAt: campaign.deadline || new Date(Date.now() + 30 * 86400000).toISOString(),
        totalValue: Number(collab.agreed_budget || campaign.budget_min || 0),
        terms: raw.terms || '',
        parties: [
            {
                id: 'brand',
                name: collab.business?.company_name || 'Brand',
                role: 'brand',
                email: collab.business?.email || '',
                signed: Boolean(raw.signed_by_business),
                signedAt: raw.signed_by_business ? raw.updated_at : undefined,
            },
            {
                id: 'creator',
                name: collab.creator?.display_name || 'Creator',
                role: 'creator',
                email: collab.creator?.email || '',
                signed: Boolean(raw.signed_by_creator),
                signedAt: raw.signed_by_creator ? raw.updated_at : undefined,
            },
        ],
        clauses: [
            {
                id: 'terms',
                title: 'Agreement Terms & Deliverables',
                body: raw.terms || 'Standard DEGO creator collaboration and deliverable terms apply.',
                editable: true,
            },
        ],
    };
}

export const contractService = {
    async getContracts(): Promise<Contract[]> {
        const role = useAuthStore.getState().user?.role;
        const endpoint = role === 'business' ? '/business/contracts' : '/creator/collabs/contracts';
        const response = await api.get(endpoint);
        const list = response.data.data || [];
        return list.map(mapBackendContract);
    },

    async getContractById(id: string): Promise<Contract | null> {
        const response = await api.get(`/business/contracts/${id}`);
        const raw = response.data.data;
        return raw ? mapBackendContract(raw) : null;
    },

    async generateContract(collaborationId: string, terms: string): Promise<Contract> {
        const response = await api.post('/business/contracts/generate', { collaborationId, terms });
        return mapBackendContract(response.data.data);
    },

    async signContract(contractId: string): Promise<Contract> {
        const response = await api.post('/business/contracts/sign', { contractId });
        return mapBackendContract(response.data.data);
    },

    async terminateContract(contractId: string, reason: string): Promise<Contract> {
        const response = await api.post('/business/contracts/terminate', { contractId, reason });
        return mapBackendContract(response.data.data);
    },

    async getTemplates(): Promise<any[]> {
        const response = await api.get('/business/contracts/templates');
        return response.data.data || [];
    },

    getSignatureProgress(contract: Contract): { signed: number; total: number } {
        return {
            signed: contract.parties.filter((p) => p.signed).length,
            total: contract.parties.length,
        };
    },
};
