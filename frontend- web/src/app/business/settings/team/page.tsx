"use client";

import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
    Users,
    UserPlus,
    Shield,
    ShieldCheck,
    ShieldAlert,
    History,
    Activity,
    Trash2,
    Settings,
    Mail,
    X,
    ChevronDown,
    CheckCircle2,
    Zap,
    Lock,
} from 'lucide-react';
import { useToast } from '@/components/ui/Toast';
import { teamService, TeamMember, MemberRole, AuditLog } from '@/lib/services/teamService';
import { clsx } from 'clsx';

const ROLE_COLORS: Record<MemberRole, string> = {
    Admin: 'text-primary',
    Manager: 'text-blue-400',
    Viewer: 'text-muted-foreground',
};

const ROLE_ICONS: Record<MemberRole, React.ElementType> = {
    Admin: ShieldCheck,
    Manager: Shield,
    Viewer: Activity,
};

const AUDIT_COLORS: Record<string, string> = {
    invite: 'bg-blue-500',
    remove: 'bg-red-500',
    role_change: 'bg-yellow-500',
    other: 'bg-primary',
};

// Invite Modal Component
function InviteModal({ onClose, onInvite }: { onClose: () => void; onInvite: (email: string, role: MemberRole) => void }) {
    const [email, setEmail] = useState('');
    const [role, setRole] = useState<MemberRole>('Viewer');
    const roles = teamService.getRoles();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!email.trim() || !email.includes('@')) return;
        onInvite(email, role);
    };

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 animate-in fade-in duration-300">
            <div className="absolute inset-0 bg-background/90 backdrop-blur-xl" onClick={onClose} />
            <div className="relative w-full max-w-lg bg-charcoal border border-white/10 rounded-3xl shadow-[0_32px_120px_rgba(0,0,0,0.8)] overflow-hidden animate-in zoom-in-95 duration-500">
                <div className="p-8 border-b border-white/5 flex items-center justify-between">
                    <div>
                        <h3 className="text-2xl font-black italic uppercase">Invite <span className="text-primary underline">Member</span></h3>
                        <p className="text-xs text-muted-foreground font-medium mt-1 italic">They will receive an email to join your workspace.</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full transition-colors text-muted-foreground hover:text-white">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-6">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Email Address</label>
                        <div className="relative">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                placeholder="teammate@brand.com"
                                className="w-full bg-background border border-white/10 rounded-xl py-4 pl-10 pr-4 text-sm outline-none focus:border-primary/50 transition-all italic placeholder:italic placeholder:text-muted-foreground/50"
                            />
                        </div>
                    </div>

                    <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Access Role</label>
                        <div className="grid grid-cols-3 gap-3">
                            {roles.map(r => {
                                const Icon = ROLE_ICONS[r];
                                const isSelected = role === r;
                                const perms = teamService.getRolePermissions(r);
                                return (
                                    <button
                                        key={r}
                                        type="button"
                                        onClick={() => setRole(r)}
                                        className={clsx(
                                            "p-4 rounded-2xl border text-left transition-all space-y-2",
                                            isSelected
                                                ? "border-primary bg-primary/10 shadow-[0_0_20px_rgba(212,255,0,0.1)]"
                                                : "border-white/5 bg-white/5 hover:border-white/20"
                                        )}
                                    >
                                        <Icon size={20} className={isSelected ? 'text-primary' : 'text-muted-foreground'} />
                                        <p className={clsx("text-sm font-black italic uppercase", isSelected ? 'text-primary' : 'text-muted-foreground')}>{r}</p>
                                        <p className="text-[9px] text-muted-foreground font-medium leading-relaxed">
                                            {perms[0]}
                                        </p>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="p-4 bg-primary/5 border border-primary/20 rounded-2xl space-y-2">
                        <p className="text-[10px] font-black uppercase tracking-widest text-primary italic flex items-center gap-2">
                            <Zap size={12} fill="currentColor" /> {role} Permissions
                        </p>
                        <ul className="space-y-1.5">
                            {teamService.getRolePermissions(role).map(perm => (
                                <li key={perm} className="flex items-center gap-2 text-xs text-white/70 italic font-medium">
                                    <CheckCircle2 size={12} className="text-primary shrink-0" /> {perm}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="flex gap-4">
                        <Button type="button" variant="outline" className="flex-1 h-14 italic font-black uppercase text-xs border-white/10" onClick={onClose}>Cancel</Button>
                        <Button type="submit" className="flex-1 h-14 italic font-black uppercase tracking-widest gap-2 shadow-2xl shadow-primary/20">
                            <UserPlus size={18} /> Send Invite
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// Role Selector Dropdown
function RoleSelector({ member, onUpdate }: { member: TeamMember; onUpdate: (id: number | string, role: MemberRole) => void }) {
    const [open, setOpen] = useState(false);
    const roles = teamService.getRoles();

    return (
        <div className="relative">
            <button
                onClick={() => setOpen(!open)}
                disabled={member.name === 'Omkar M.'}
                className={clsx(
                    "flex items-center gap-1.5 text-xs font-bold italic transition-colors px-2 py-1 rounded-lg",
                    member.name === 'Omkar M.' ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white/10',
                    ROLE_COLORS[member.role]
                )}
            >
                {member.role} <ChevronDown size={12} />
            </button>
            {open && (
                <div className="absolute right-0 top-8 z-50 w-32 bg-charcoal border border-white/10 rounded-xl shadow-2xl overflow-hidden animate-in slide-in-from-top-2 duration-200">
                    {roles.map(r => (
                        <button
                            key={r}
                            onClick={() => { onUpdate(member.id, r); setOpen(false); }}
                            className={clsx(
                                "w-full text-left px-4 py-3 text-xs font-bold italic hover:bg-primary/10 transition-colors",
                                r === member.role ? 'text-primary' : 'text-muted-foreground'
                            )}
                        >
                            {r}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

export default function TeamManagementPage() {
    const { showToast } = useToast();
    const [team, setTeam] = useState<TeamMember[]>([]);
    const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
    const [isInviteOpen, setIsInviteOpen] = useState(false);

    const refresh = async () => {
        try {
            const data = await teamService.fetchTeamData();
            setTeam(data.members);
            setAuditLogs(data.auditLogs);
        } catch (error) {
            console.error('Failed to load team data', error);
        }
    };

    React.useEffect(() => {
        refresh();
    }, []);

    const handleInvite = async (email: string, role: MemberRole) => {
        try {
            await teamService.inviteMember(email, role);
            await refresh();
            setIsInviteOpen(false);
            showToast(`Invitation sent to ${email}`, 'success');
        } catch (err: any) {
            showToast(err?.response?.data?.message || 'Failed to invite member', 'error');
        }
    };

    const handleRemove = async (id: number | string) => {
        try {
            await teamService.removeMember(id);
            await refresh();
            showToast('Member removed successfully', 'info');
        } catch (err: any) {
            showToast(err?.response?.data?.message || 'Failed to remove member', 'error');
        }
    };

    const handleRoleUpdate = async (id: number | string, role: MemberRole) => {
        try {
            await teamService.updateRole(id, role);
            await refresh();
            showToast(`Role updated to ${role}`, 'success');
        } catch (err: any) {
            showToast(err?.response?.data?.message || 'Failed to update role', 'error');
        }
    };

    const activeCount = team.filter(m => m.status === 'Active').length;

    return (
        <DashboardLayout role="business">
            <div className="space-y-8 pb-12">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-1">
                        <h1 className="text-4xl font-black italic tracking-tight uppercase flex items-center gap-3">
                            Team <span className="text-primary italic underline underline-offset-8">Operations</span>
                        </h1>
                        <p className="text-muted-foreground font-medium italic">Manage collaborative seats and role-based access control.</p>
                    </div>
                    <Button
                        onClick={() => setIsInviteOpen(true)}
                        className="h-14 px-8 italic font-black uppercase tracking-widest gap-2 shadow-2xl shadow-primary/20"
                    >
                        <UserPlus size={20} /> Invite Member
                    </Button>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="bg-charcoal/50 border-forest/10 p-6">
                        <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Active Seats</div>
                        <div className="text-3xl font-black italic mt-1">{team.length} <span className="text-sm font-bold text-muted-foreground">/ 10</span></div>
                        <div className="w-full h-1.5 bg-white/5 rounded-full mt-4 overflow-hidden">
                            <div className="h-full bg-primary transition-all duration-700" style={{ width: `${(team.length / 10) * 100}%` }} />
                        </div>
                    </Card>
                    <Card className="bg-charcoal/50 border-forest/10 p-6 group">
                        <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Team Role Strength</div>
                        <div className="text-3xl font-black italic mt-1 flex items-center gap-2">
                            High <ShieldCheck className="text-primary group-hover:scale-110 transition-transform" />
                        </div>
                        <p className="text-[10px] text-muted-foreground font-bold mt-2">Optimal distribution of permissions.</p>
                    </Card>
                    <Card className="bg-primary text-secondary border-none p-6 shadow-xl shadow-primary/10">
                        <div className="text-[10px] font-black uppercase tracking-widest opacity-70">Next Upgrade</div>
                        <div className="text-2xl font-black italic mt-1 uppercase">Unlimited Seats</div>
                        <Button variant="outline" className="w-full mt-4 h-10 border-secondary/20 hover:bg-secondary hover:text-white font-black uppercase italic text-[10px]">Upgrade to Enterprise</Button>
                    </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Team Roster */}
                    <div className="lg:col-span-2 space-y-6">
                        <Card className="bg-charcoal/50 border-forest/10 overflow-hidden">
                            <CardHeader className="border-b border-white/5 bg-white/5">
                                <CardTitle className="text-lg flex items-center gap-3">
                                    <Users size={18} className="text-primary" />
                                    Member Roster
                                    <span className="ml-auto text-[10px] font-black uppercase tracking-widest text-muted-foreground bg-white/5 px-3 py-1 rounded-lg">
                                        {activeCount} Active
                                    </span>
                                </CardTitle>
                            </CardHeader>
                            <div className="divide-y divide-white/5">
                                {team.map((member) => {
                                    const RoleIcon = ROLE_ICONS[member.role];
                                    return (
                                        <div key={member.id} className="p-6 flex items-center justify-between group hover:bg-primary/5 transition-colors">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-xl bg-background border border-border overflow-hidden shadow-2xl">
                                                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${member.id}`} alt="" />
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-sm tracking-tight flex items-center gap-2">
                                                        {member.name}
                                                        {member.name === 'Omkar M.' && (
                                                            <span className="text-[8px] font-black uppercase tracking-widest text-primary bg-primary/10 px-2 py-0.5 rounded-full italic">You</span>
                                                        )}
                                                    </h4>
                                                    <div className="flex items-center gap-2 text-[10px] font-medium text-muted-foreground italic">
                                                        <Mail size={10} /> {member.email}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-8">
                                                <div className="hidden md:block text-right">
                                                    <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Status</div>
                                                    <div className={clsx("font-bold text-xs mt-1", member.status === 'Active' ? 'text-primary' : 'text-orange-400')}>
                                                        {member.status === 'Pending' && <span className="mr-1 inline-block w-1.5 h-1.5 rounded-full bg-orange-400 animate-pulse" />}
                                                        {member.status}
                                                    </div>
                                                </div>
                                                <div className="hidden md:block">
                                                    <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Role</div>
                                                    <RoleSelector member={member} onUpdate={handleRoleUpdate} />
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    {member.name !== 'Omkar M.' && (
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="text-muted-foreground hover:text-destructive"
                                                            onClick={() => handleRemove(member.id)}
                                                        >
                                                            <Trash2 size={18} />
                                                        </Button>
                                                    )}
                                                    {member.name === 'Omkar M.' && (
                                                        <Button variant="ghost" size="icon" className="text-muted-foreground opacity-30 cursor-not-allowed">
                                                            <Lock size={18} />
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </Card>
                    </div>

                    {/* Audit Ledger Side Column */}
                    <div className="space-y-6">
                        <Card className="bg-charcoal/50 border-forest/10 p-6">
                            <h3 className="font-black italic uppercase text-sm mb-6 flex items-center gap-2">
                                <History className="text-primary" size={18} /> Audit Ledger
                            </h3>
                            <div className="space-y-6">
                                {auditLogs.slice(0, 5).map((log, i) => (
                                    <div key={log.id} className="flex gap-4 relative">
                                        {i !== Math.min(4, auditLogs.length - 1) && (
                                            <div className="absolute left-[11px] top-6 w-0.5 h-full bg-white/5" />
                                        )}
                                        <div className={clsx("w-6 h-6 rounded-full border-2 border-background shrink-0 mt-1 shadow-2xl", AUDIT_COLORS[log.type])} />
                                        <div>
                                            <div className="text-xs font-bold tracking-tight">{log.user}</div>
                                            <p className="text-[10px] text-muted-foreground font-medium italic">{log.action}</p>
                                            <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/50">{log.time}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <Button variant="ghost" className="w-full mt-8 h-10 italic font-black uppercase text-[10px] border border-white/5">View Full Audit Log</Button>
                        </Card>

                        <Card className="bg-forest/10 border-forest/20 p-6 space-y-4">
                            <div className="flex items-center gap-2 text-primary">
                                <ShieldAlert size={18} />
                                <span className="text-[10px] font-black uppercase tracking-widest">Security Protocol</span>
                            </div>
                            <p className="text-xs text-muted-foreground italic leading-relaxed">
                                Changes to Admin roles or Wallet settings require a 24h cooldown period for team security.
                            </p>
                        </Card>
                    </div>
                </div>
            </div>

            {isInviteOpen && (
                <InviteModal onClose={() => setIsInviteOpen(false)} onInvite={handleInvite} />
            )}
        </DashboardLayout>
    );
}
