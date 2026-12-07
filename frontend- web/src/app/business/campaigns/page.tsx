"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
    Plus, Search, Filter, Eye, MoreHorizontal,
    TrendingUp, Users, DollarSign, Clock, Loader2
} from 'lucide-react';
import { clsx } from 'clsx';
import { businessService, Campaign } from '@/lib/services/businessService';
import { useToast } from '@/components/ui/Toast';

const STATUS_STYLES: Record<string, string> = {
    active: 'bg-primary/10 border-primary/20 text-primary',
    live: 'bg-primary/10 border-primary/20 text-primary',
    draft: 'bg-muted border-border text-muted-foreground',
    completed: 'bg-forest/20 border-forest/30 text-primary',
    paused: 'bg-orange-400/10 border-orange-400/20 text-orange-400',
};

export default function CampaignListPage() {
    const { showToast } = useToast();
    const [campaigns, setCampaigns] = useState<Campaign[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');

    useEffect(() => {
        async function fetchCampaigns() {
            try {
                const data = await businessService.getCampaigns();
                setCampaigns(data);
            } catch (error) {
                console.error('Failed to fetch campaigns:', error);
                showToast('Failed to load campaigns', 'error');
            } finally {
                setIsLoading(false);
            }
        }
        fetchCampaigns();
    }, []);

    const filtered = campaigns.filter(c => {
        const matchSearch = c.title.toLowerCase().includes(search.toLowerCase());
        const matchStatus = statusFilter === 'all' || c.status === statusFilter;
        return matchSearch && matchStatus;
    });

    const statuses = ['all', ...Array.from(new Set(campaigns.map(c => c.status)))];

    const totalBudget = campaigns.reduce((acc, c) => acc + c.budget, 0);
    const totalApplicants = campaigns.reduce((acc, c) => acc + c.applicants, 0);
    const activeCampaigns = campaigns.filter(c => c.status === 'active' || c.status === 'live').length;

    return (
        <DashboardLayout role="business">
            <div className="space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <h1 className="text-4xl font-black italic uppercase tracking-tight">
                            My <span className="text-primary underline">Campaigns</span>
                        </h1>
                        <p className="text-muted-foreground mt-2 font-medium italic">
                            Manage and track all your creator collaboration campaigns.
                        </p>
                    </div>
                    <Link href="/business/campaigns/create">
                        <Button className="gap-2 h-12 px-6 italic font-black uppercase tracking-widest shadow-xl shadow-primary/20">
                            <Plus size={18} /> New Campaign
                        </Button>
                    </Link>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                        { label: 'Total Campaigns', value: campaigns.length, icon: TrendingUp, color: 'text-primary' },
                        { label: 'Active', value: activeCampaigns, icon: Clock, color: 'text-blue-400' },
                        { label: 'Total Applicants', value: totalApplicants, icon: Users, color: 'text-pink-400' },
                        { label: 'Total Budget', value: `$${(totalBudget / 1000).toFixed(1)}K`, icon: DollarSign, color: 'text-yellow-400' },
                    ].map(({ label, value, icon: Icon, color }) => (
                        <Card key={label} className="bg-charcoal border-white/5 p-5">
                            <Icon size={18} className={`${color} mb-2`} />
                            <div className="text-2xl font-black italic">{value}</div>
                            <div className="text-[9px] font-black uppercase tracking-widest text-muted-foreground mt-1">{label}</div>
                        </Card>
                    ))}
                </div>

                {/* Filters */}
                <div className="flex flex-col sm:flex-row gap-4">
                    <div className="relative flex-1">
                        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                        <input
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Search campaigns..."
                            className="w-full bg-charcoal border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm outline-none focus:border-primary/50 transition-all italic placeholder:italic placeholder:text-muted-foreground/50"
                        />
                    </div>
                    <div className="flex items-center gap-2 bg-charcoal border border-white/10 rounded-xl px-2">
                        {statuses.map(s => (
                            <button
                                key={s}
                                onClick={() => setStatusFilter(s)}
                                className={clsx(
                                    'px-3 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all',
                                    statusFilter === s ? 'bg-primary text-secondary' : 'text-muted-foreground hover:text-white'
                                )}
                            >
                                {s}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Campaign List */}
                <Card className="bg-charcoal border-white/5 overflow-hidden">
                    {isLoading ? (
                        <div className="p-12 flex items-center justify-center gap-3 text-muted-foreground italic">
                            <Loader2 size={20} className="animate-spin" />
                            Loading campaigns...
                        </div>
                    ) : (
                        <div className="w-full overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-white/5 bg-forest/5">
                                        <th className="p-4 text-xs font-black uppercase tracking-widest text-muted-foreground">Campaign</th>
                                        <th className="p-4 text-xs font-black uppercase tracking-widest text-muted-foreground text-center">Status</th>
                                        <th className="p-4 text-xs font-black uppercase tracking-widest text-muted-foreground text-right">Budget</th>
                                        <th className="p-4 text-xs font-black uppercase tracking-widest text-muted-foreground text-center">Applicants</th>
                                        <th className="p-4 text-xs font-black uppercase tracking-widest text-muted-foreground">Deadline</th>
                                        <th className="p-4 text-xs font-black uppercase tracking-widest text-muted-foreground text-center">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {filtered.map((campaign) => (
                                        <tr key={campaign.id} className="group hover:bg-primary/5 transition-colors">
                                            <td className="p-4">
                                                <div>
                                                    <p className="font-bold text-sm group-hover:text-primary transition-colors">{campaign.title}</p>
                                                    <p className="text-[10px] text-muted-foreground mt-0.5 line-clamp-1">{campaign.description || 'No description'}</p>
                                                </div>
                                            </td>
                                            <td className="p-4 text-center">
                                                <span className={clsx(
                                                    'px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border inline-block',
                                                    STATUS_STYLES[campaign.status] || STATUS_STYLES.draft
                                                )}>
                                                    {campaign.status}
                                                </span>
                                            </td>
                                            <td className="p-4 text-right font-bold text-sm">
                                                ${campaign.budget.toLocaleString()}
                                            </td>
                                            <td className="p-4 text-center">
                                                <span className="text-sm font-bold">{campaign.applicants}</span>
                                            </td>
                                            <td className="p-4 text-sm text-muted-foreground">
                                                {campaign.deadline}
                                            </td>
                                            <td className="p-4 text-center">
                                                <Link href={`/business/campaigns/${campaign.id}`}>
                                                    <Button variant="ghost" size="sm" className="text-[10px] font-black uppercase tracking-widest gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <Eye size={14} /> View
                                                    </Button>
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                    {filtered.length === 0 && (
                                        <tr>
                                            <td colSpan={6} className="p-12 text-center text-muted-foreground italic">
                                                {campaigns.length === 0
                                                    ? 'No campaigns yet. Create your first campaign to get started!'
                                                    : 'No campaigns match your search criteria.'
                                                }
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </Card>
            </div>
        </DashboardLayout>
    );
}
