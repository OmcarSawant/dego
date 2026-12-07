import api from '../api';

export type MemberRole = 'Admin' | 'Manager' | 'Viewer';
export type MemberStatus = 'Active' | 'Pending';

export interface TeamMember {
    id: number | string;
    name: string;
    email: string;
    role: MemberRole;
    status: MemberStatus;
    lastActive: string;
    avatar?: string;
}

export interface AuditLog {
    id: number | string;
    user: string;
    action: string;
    time: string;
    type: 'invite' | 'remove' | 'role_change' | 'other';
}

const ROLE_PERMISSIONS: Record<MemberRole, string[]> = {
    Admin: ['Full Financial Access', 'Team Settings', 'Contract Signing', 'Campaign Management'],
    Manager: ['Campaign Management', 'Creator Invites', 'Content Review'],
    Viewer: ['Analytics Read-Only', 'Campaign View'],
};

export const teamService = {
    async fetchTeamData(): Promise<{ members: TeamMember[]; auditLogs: AuditLog[] }> {
        const response = await api.get('/business/team');
        return response.data.data || { members: [], auditLogs: [] };
    },

    async getTeam(): Promise<TeamMember[]> {
        const data = await this.fetchTeamData();
        return data.members;
    },

    async getAuditLogs(): Promise<AuditLog[]> {
        const data = await this.fetchTeamData();
        return data.auditLogs;
    },

    getRolePermissions(role: MemberRole): string[] {
        return ROLE_PERMISSIONS[role];
    },

    getRoles(): MemberRole[] {
        return ['Admin', 'Manager', 'Viewer'];
    },

    async inviteMember(email: string, role: MemberRole): Promise<TeamMember> {
        const response = await api.post('/business/team/invite', { email, role });
        return response.data.data;
    },

    async updateRole(memberId: number | string, role: MemberRole): Promise<TeamMember> {
        const response = await api.patch(`/business/team/${memberId}`, { role });
        return response.data.data;
    },

    async removeMember(memberId: number | string): Promise<void> {
        await api.delete(`/business/team/${memberId}`);
    },
};
