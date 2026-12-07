"use client";

import React from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
    BarChart3,
    TrendingUp,
    DollarSign,
    Target,
    ArrowUpRight,
    Users,
    Zap,
    Filter,
    Download,
    Sparkles,
    BrainCircuit
} from 'lucide-react';
import { businessService } from '@/lib/services/businessService';

export default function BusinessAnalyticsPage() {
    const [stats, setStats] = React.useState([
        { label: 'Total Budget Managed', value: '$0', trend: '0%', icon: DollarSign },
        { label: 'Avg. ROI per Campaign', value: '0x', trend: '0', icon: TrendingUp },
        { label: 'Active Collaborations', value: '0', trend: '0', icon: Users },
        { label: 'Total Campaigns', value: '0', trend: 'Stable', icon: Target },
    ]);
    const [loading, setLoading] = React.useState(true);
    const [collaborations, setCollaborations] = React.useState<any[]>([]);
    const [monthlySpending, setMonthlySpending] = React.useState<number[]>(new Array(12).fill(0));

    React.useEffect(() => {
        const fetchData = async () => {
            try {
                const report = await businessService.getAnalyticsReport();
                const collabs = await businessService.getCollaborations();

                setStats([
                    { label: 'Total Budget Managed', value: `$${(report.totalSpent || 0).toLocaleString()}`, trend: 'Live', icon: DollarSign },
                    { label: 'Avg. ROI per Campaign', value: `${report.avgROI || 0}x`, trend: 'Live', icon: TrendingUp },
                    { label: 'Active Collaborations', value: (report.activeEscrow || 0).toString(), trend: 'Live', icon: Users },
                    { label: 'Total Campaigns', value: (report.totalCampaigns || 0).toString(), trend: 'Stable', icon: Target },
                ]);

                if (report.monthlySpending) {
                    setMonthlySpending(report.monthlySpending);
                }

                setCollaborations(collabs);
            } catch (error) {
                console.error('Failed to fetch analytics data', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    return (
        <DashboardLayout role="business">
            <div className="space-y-8 pb-12">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-1">
                        <h1 className="text-4xl font-black italic tracking-tight uppercase">Financial <span className="text-primary">Intelligence</span></h1>
                        <p className="text-muted-foreground">Deep ROI metrics and cross-campaign performance clusters.</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Button variant="outline" className="gap-2 h-12 border-white/10 text-muted-foreground hover:text-white">
                            <Filter size={18} /> Detailed Filters
                        </Button>
                        <Button className="gap-2 h-12 italic font-black uppercase tracking-widest px-8 shadow-xl shadow-primary/20">
                            <Download size={18} /> Export Intel
                        </Button>
                    </div>
                </div>

                {/* Analytics Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {stats.map(stat => (
                        <Card key={stat.label} className="bg-charcoal/50 border-forest/10 relative overflow-hidden group hover:border-primary/30 transition-all">
                            <CardHeader className="pb-2">
                                <CardDescription className="text-[10px] font-black uppercase tracking-widest">{stat.label}</CardDescription>
                                <CardTitle className="text-3xl font-black italic">{stat.value}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-center gap-1.5 text-xs font-bold text-primary">
                                    <ArrowUpRight size={14} /> {stat.trend} vs last month
                                </div>
                            </CardContent>
                            <stat.icon size={60} className="absolute -right-4 -bottom-4 opacity-5 text-primary group-hover:opacity-10 transition-opacity" />
                        </Card>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Budget Allocation Chart (Simulated) */}
                    <Card className="lg:col-span-2 bg-charcoal/50 border-forest/10 p-1">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle className="text-xl">Budget Utilization</CardTitle>
                                <CardDescription>Monthly burn rate vs allocated capital.</CardDescription>
                            </div>
                            <BarChart3 className="text-primary" size={24} />
                        </CardHeader>
                        <CardContent className="h-80 flex items-end gap-3 px-6 pb-6">
                            {monthlySpending.map((h, i) => (
                                <div key={i} className="flex-1 space-y-2 group relative">
                                    <div
                                        className="w-full bg-primary/20 group-hover:bg-primary transition-all rounded-t-sm"
                                        style={{ height: `${Math.max(5, (h / (Math.max(...monthlySpending, 1))) * 100)}%` }}
                                    />
                                    <div className="text-[8px] font-black uppercase text-muted-foreground text-center">M{i + 1}</div>

                                    {/* Tooltip */}
                                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-primary text-secondary px-2 py-1 rounded text-[8px] font-black opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                                        ${h.toLocaleString()}
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    {/* AI Predictor (Placeholder for future) */}
                    <Card className="bg-primary text-secondary border-none shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-8 opacity-20 rotate-12">
                            <Zap size={140} />
                        </div>
                        <CardHeader>
                            <span className="text-[10px] font-black uppercase tracking-widest bg-secondary/10 px-2 py-1 rounded-lg w-fit">Predictive AI</span>
                            <CardTitle className="text-2xl font-black italic leading-none">Insights</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="text-sm font-medium leading-relaxed opacity-80">
                                Real-time predictive metrics will appear here once more historical campaign data is collected.
                            </div>
                            <Button variant="outline" className="w-full border-secondary/20 hover:bg-secondary hover:text-white font-black uppercase italic text-xs h-12" disabled>Awaiting Data</Button>
                        </CardContent>
                    </Card>
                </div>

                {/* Campaign Simulator - Hidden while no data */}
                {collaborations.length > 0 && (
                    <Card className="bg-charcoal/30 border-primary/20 p-8 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                            <Sparkles size={120} />
                        </div>
                        <div className="flex flex-col lg:flex-row gap-12 items-center">
                            <div className="lg:w-1/3 space-y-4">
                                <h3 className="text-2xl font-black italic uppercase tracking-tight flex items-center gap-3">
                                    <BrainCircuit className="text-primary" /> Campaign Simulator
                                </h3>
                                <p className="text-sm text-muted-foreground italic font-medium leading-relaxed">
                                    Predict conversion rates by cross-referencing creator audience demographics with your product category.
                                </p>
                            </div>

                            <div className="flex-1 w-full flex items-center justify-center p-12 bg-white/5 rounded-2xl border border-white/5 border-dashed">
                                <p className="text-muted-foreground text-sm italic">Simulator requires active campaign data to run predictions.</p>
                            </div>
                        </div>
                    </Card>
                )}

                {/* Top Performers Table */}
                <Card className="bg-charcoal/50 border-forest/10 overflow-hidden">
                    <CardHeader>
                        <CardTitle>Creator Performance Cluster</CardTitle>
                        <CardDescription>Direct ROI measurement per collaborative partner.</CardDescription>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-white/5 border-b border-white/5">
                                    <tr>
                                        <th className="p-4 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Creator</th>
                                        <th className="p-4 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Campaign</th>
                                        <th className="p-4 text-[10px] font-black uppercase tracking-widest text-muted-foreground">CPE</th>
                                        <th className="p-4 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Conversion</th>
                                        <th className="p-4 text-[10px] font-black uppercase tracking-widest text-muted-foreground">ROI</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {collaborations.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="p-12 text-center text-muted-foreground italic text-sm">
                                                No active collaborations found. Start a campaign to see performance metrics.
                                            </td>
                                        </tr>
                                    ) : (
                                        collaborations.map((collab, i) => (
                                            <tr key={i} className="hover:bg-primary/5 transition-colors">
                                                <td className="p-4 font-bold text-sm italic">{collab.creator?.display_name || 'Anonymous Creator'}</td>
                                                <td className="p-4 text-xs text-muted-foreground">{collab.campaign?.title || 'Unknown Campaign'}</td>
                                                <td className="p-4 text-xs font-mono">${(collab.agreed_amount || 0).toLocaleString()}</td>
                                                <td className="p-4 text-xs font-bold text-primary">Pending</td>
                                                <td className="p-4 text-xs font-black italic text-primary">{collab.status.toUpperCase()}</td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </DashboardLayout>
    );
}
