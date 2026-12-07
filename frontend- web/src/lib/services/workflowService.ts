import api from '../api';

export type WorkflowStatus = 'active' | 'paused' | 'draft';
export type WorkflowTrigger =
    | 'Milestone Completed'
    | 'Deliverable Approved'
    | 'Engagement > 8%'
    | 'Contract Signed'
    | 'Payment Received'
    | 'Custom';

export type WorkflowAction =
    | 'Release Escrow (30%)'
    | 'Notify Team Admin'
    | 'Generate License PDF'
    | 'Send Email Recap'
    | 'Archive Campaign'
    | 'Custom';

export interface WorkflowStep {
    id: string;
    label: string;
    type: 'trigger' | 'condition' | 'action';
    status: 'pending' | 'active' | 'done' | 'failed';
    detail: string;
}

export interface ExecutionLog {
    id: number | string;
    workflowName: string;
    time: string;
    result: 'success' | 'failed' | 'pending';
}

export interface Workflow {
    id: number | string;
    name: string;
    trigger: WorkflowTrigger;
    action: WorkflowAction;
    status: WorkflowStatus;
    executedToday: number;
    steps: WorkflowStep[];
    lastRunAt?: string;
}

export const workflowService = {
    async fetchWorkflowsData(): Promise<{ workflows: Workflow[]; logs: ExecutionLog[] }> {
        const response = await api.get('/business/workflows');
        return response.data.data || { workflows: [], logs: [] };
    },

    async getWorkflows(): Promise<Workflow[]> {
        const data = await this.fetchWorkflowsData();
        return data.workflows;
    },

    async getLogs(): Promise<ExecutionLog[]> {
        const data = await this.fetchWorkflowsData();
        return data.logs;
    },

    getAvailableTriggers(): WorkflowTrigger[] {
        return ['Milestone Completed', 'Deliverable Approved', 'Engagement > 8%', 'Contract Signed', 'Payment Received', 'Custom'];
    },

    getAvailableActions(): WorkflowAction[] {
        return ['Release Escrow (30%)', 'Notify Team Admin', 'Generate License PDF', 'Send Email Recap', 'Archive Campaign', 'Custom'];
    },

    async toggleStatus(id: number | string): Promise<Workflow> {
        const response = await api.patch(`/business/workflows/${id}/toggle`);
        return response.data.data;
    },

    async createWorkflow(name: string, trigger: WorkflowTrigger, action: WorkflowAction): Promise<Workflow> {
        const response = await api.post('/business/workflows', { name, trigger, action });
        return response.data.data;
    },

    async deleteWorkflow(id: number | string): Promise<void> {
        await api.delete(`/business/workflows/${id}`);
    },

    async runWorkflow(id: number | string): Promise<{ workflow: Workflow; log: ExecutionLog }> {
        const response = await api.post(`/business/workflows/${id}/run`);
        return response.data.data;
    },
};
