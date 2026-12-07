"use client";

import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
    CheckCircle2, Clock, AlertTriangle, XCircle,
    Package, Zap, TrendingUp, BarChart3,
    ArrowUpRight, Filter, Eye, FileText,
    Calendar, RefreshCw
} from 'lucide-react';
import { useToast } from '@/components/ui/Toast';
import { clsx } from 'clsx';
import api from '@/lib/api';

type DelivStatus = 'Delivered' | 'In Review' | 'Late' | 'Rejected' | 'Pending';

interface Deliverable {
    id: number;
    campaign: string;
    creator: string;
    type: string;
    dueDate: string;
    submittedDate?: string;
    status: DelivStatus;
    views?: string;
    engagement?: string;
    link?: string;
}

const MOCK_DELIVERABLES: Deliverable[] = [];

const STATUS_CONFIG: Record<DelivStatus, { color: string; bg: string; icon: React.ElementType }> = {
    Delivered: { color: 'text-primary', bg: 'bg-primary/10', icon: CheckCircle2 },
    'In Review': { color: 'text-blue-400', bg: 'bg-blue-400/10', icon: Eye },
    Late: { color: 'text-orange-400', bg: 'bg-orange-400/10', icon: AlertTriangle },
    Rejected: { color: 'text-red-400', bg: 'bg-red-400/10', icon: XCircle },
    Pending: { color: 'text-muted-foreground', bg: 'bg-white/5', icon: Clock },
};

import { collaborationService } from '@/lib/services/collaborationService';

export default function DeliverableTrackingPage() {
    const { showToast } = useToast();
    const [deliverables, setDeliverables] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filter, setFilter] = useState<DelivStatus | 'All'>('All');

    React.useEffect(() => {
        const fetchDeliverables = async () => {
            try {
                // For business, we might need a specific endpoint or parse from campaigns
                // Assuming it's available via a generic call for now
                const response = await api.get('/business/campaign/my-campaigns');
                // Flatten collaborations from campaigns
                const allCollabs: any[] = [];
                response.data.data.forEach((camp: any) => {
                    if (camp.collaborations) {
                        camp.collaborations.forEach((collab: any) => {
                            allCollabs.push({
                                id: collab.id,
                                campaign: camp.title,
                                creator: collab.creator?.display_name || collab.creator?.name || 'Unknown',
                                type: collab.type || 'Content Piece',
                                dueDate: collab.due_date ? new Date(collab.due_date).toLocaleDateString() : 'TBD',
                                submittedDate: collab.submitted_at ? new Date(collab.submitted_at).toLocaleDateString() : undefined,
                                status: collab.status === 'submitted' ? 'In Review' :
                                    collab.status === 'active' ? 'Pending' :
                                        collab.status === 'completed' ? 'Delivered' :
                                            collab.status === 'cancelled' ? 'Rejected' : 'Pending',
                                views: collab.metadata?.views || '—',
                                engagement: collab.metadata?.engagement || '—',
                                link: collab.deliverable_url
                            });
                        });
                    }
                });
                setDeliverables(allCollabs);
            } catch (error) {
                console.error('Failed to fetch deliverables', error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchDeliverables();
    }, []);

    const filtered = filter === 'All' ? deliverables : deliverables.filter(d => d.status === filter);

    const counts = {
        delivered: deliverables.filter(d => d.status === 'Delivered').length,
        late: deliverables.filter(d => d.status === 'Late').length,
        pending: deliverables.filter(d => d.status === 'Pending' || d.status === 'In Review').length,
        total: deliverables.length,
    };

    const handleApprove = async (id: number) => {
        try {
            await api.post('/business/payments/release-payment', { collaborationId: id });
            setDeliverables(prev => prev.map(d => d.id === id ? { ...d, status: 'Delivered' } : d));
            showToast('Deliverable approved and payment released!', 'success');
        } catch (error) {
            showToast('Failed to approve deliverable', 'error');
        }
    };

    const handleReject = (id: number) => {
        // Mocking reject for now as there's no specific reject endpoint yet
        setDeliverables(prev => prev.map(d => d.id === id ? { ...d, status: 'Rejected' } : d));
        showToast('Deliverable rejected.', 'info');
    };

    return (
        <DashboardLayout role="business">
            <div className="space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <h1 className="text-4xl font-black italic uppercase tracking-tight">
                            Deliverable <span className="text-primary underline">Tracker</span>
                        </h1>
                        <p className="text-muted-foreground mt-2 font-medium italic">Track, approve, and verify all content submissions.</p>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                        { label: 'Total Deliverables', value: counts.total, icon: Package, color: 'text-muted-foreground' },
                        { label: 'Delivered', value: counts.delivered, icon: CheckCircle2, color: 'text-primary' },
                        { label: 'Pending / Review', value: counts.pending, icon: Clock, color: 'text-blue-400' },
                        { label: 'Late', value: counts.late, icon: AlertTriangle, color: 'text-orange-400' },
                    ].map(({ label, value, icon: Icon, color }) => (
                        <Card key={label} className="bg-charcoal border-white/5 p-5">
                            <Icon size={18} className={`${color} mb-2`} />
                            <div className="text-2xl font-black italic">{value}</div>
                            <div className="text-[9px] font-black uppercase tracking-widest text-muted-foreground mt-1">{label}</div>
                        </Card>
                    ))}
                </div>

                {/* Progress bar */}
                <Card className="bg-charcoal border-white/5 p-6 space-y-3">
                    <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Overall Completion</span>
                        <span className="text-sm font-black italic text-primary">{counts.total > 0 ? Math.round((counts.delivered / counts.total) * 100) : 0}%</span>
                    </div>
                    <div className="h-3 bg-white/5 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-primary to-forest transition-all duration-700"
                            style={{ width: `${counts.total > 0 ? (counts.delivered / counts.total) * 100 : 0}%` }}
                        />
                    </div>
                    <div className="flex justify-between text-[9px] text-muted-foreground font-bold uppercase tracking-widest">
                        <span>{counts.delivered} delivered</span>
                        <span>{counts.total} total</span>
                    </div>
                </Card>

                {/* Filters */}
                <div className="flex flex-wrap gap-2">
                    {(['All', 'Delivered', 'In Review', 'Pending', 'Late', 'Rejected'] as const).map(f => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={clsx(
                                'px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border',
                                filter === f ? 'bg-primary text-secondary border-primary' : 'border-white/10 text-muted-foreground hover:border-white/20'
                            )}
                        >
                            {f}
                        </button>
                    ))}
                </div>

                {/* Deliverables List */}
                <div className="space-y-4">
                    {isLoading ? (
                        <div className="p-12 text-center text-muted-foreground italic">Loading deliverables...</div>
                    ) : (
                        filtered.map(d => {
                            const conf = STATUS_CONFIG[d.status as DelivStatus] || STATUS_CONFIG['Pending'];
                            const StatusIcon = conf.icon;
                            return (
                                <Card key={d.id} className="border-white/5 overflow-hidden group hover:border-white/10 transition-all">
                                    <div className="p-5 flex flex-col md:flex-row md:items-center gap-5">
                                        <div className={clsx('w-10 h-10 rounded-xl flex items-center justify-center shrink-0', conf.bg)}>
                                            <StatusIcon size={18} className={conf.color} />
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-3 flex-wrap">
                                                <h4 className="font-black italic text-sm uppercase tracking-tight">{d.type}</h4>
                                                <span className={clsx('text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-full', conf.bg, conf.color)}>
                                                    {d.status}
                                                </span>
                                            </div>
                                            <p className="text-[10px] text-muted-foreground font-medium italic mt-1">
                                                <span className="text-white/60">{d.creator}</span> · {d.campaign}
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-6 flex-wrap">
                                            <div className="text-right">
                                                <div className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Due</div>
                                                <div className="text-xs font-bold italic">{d.dueDate}</div>
                                            </div>
                                            {d.views && d.views !== '—' && (
                                                <>
                                                    <div className="text-right hidden md:block">
                                                        <div className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Views</div>
                                                        <div className="text-xs font-black italic text-primary">{d.views}</div>
                                                    </div>
                                                    <div className="text-right hidden md:block">
                                                        <div className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Engagement</div>
                                                        <div className="text-xs font-black italic">{d.engagement}</div>
                                                    </div>
                                                </>
                                            )}

                                            {d.status === 'In Review' && (
                                                <div className="flex gap-2">
                                                    <Button size="sm" className="h-9 px-4 italic font-black uppercase text-xs gap-1.5" onClick={() => handleApprove(d.id)}>
                                                        <CheckCircle2 size={12} /> Approve
                                                    </Button>
                                                    <Button size="sm" variant="outline" className="h-9 px-4 italic font-black uppercase text-xs border-white/10 text-red-400 hover:border-red-500/30" onClick={() => handleReject(d.id)}>
                                                        <XCircle size={12} /> Reject
                                                    </Button>
                                                </div>
                                            )}
                                            {d.link && (
                                                <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary" onClick={() => window.open(d.link, '_blank')}>
                                                    <ArrowUpRight size={16} />
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                </Card>
                            );
                        })
                    )}
                    {!isLoading && filtered.length === 0 && (
                        <div className="p-12 text-center text-muted-foreground italic">No deliverables found.</div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}
