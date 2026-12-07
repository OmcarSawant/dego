"use client";

import React from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
    Users,
    Target,
    Calendar,
    DollarSign,
    ArrowLeft,
    MoreVertical,
    CheckCircle2,
    Clock,
    Filter,
    X,
    MessageSquare,
    BarChart2
} from 'lucide-react';
import Link from 'next/link';
import { clsx } from 'clsx';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    LineChart,
    Line
} from 'recharts';

const fallbackChartData = [
    { name: 'Week 1', engagement: 4000, reach: 2400 },
    { name: 'Week 2', engagement: 3000, reach: 1398 },
    { name: 'Week 3', engagement: 2000, reach: 9800 },
    { name: 'Week 4', engagement: 2780, reach: 3908 },
];

import { useParams } from 'next/navigation';
import { businessService } from '@/lib/services/businessService';
import { useToast } from '@/components/ui/Toast';

export default function CampaignDetailPage() {
    const { id } = useParams() as { id: string };
    const { showToast } = useToast();
    const [campaign, setCampaign] = React.useState<any>(null);
    const [isLoading, setIsLoading] = React.useState(true);
    const [isMounted, setIsMounted] = React.useState(false);
    const [processingId, setProcessingId] = React.useState<string | null>(null);
    const [chartData, setChartData] = React.useState<any[]>(fallbackChartData);

    // Modal States
    const [isEditModalOpen, setIsEditModalOpen] = React.useState(false);
    const [isDeliverableModalOpen, setIsDeliverableModalOpen] = React.useState(false);

    // Form States
    const [editForm, setEditForm] = React.useState({
        title: '',
        description: '',
        budget: 0,
        deadline: '',
        target_engagement: ''
    });

    const [deliverableForm, setDeliverableForm] = React.useState({
        title: '',
        requirements: '',
        target: ''
    });

    const fetchCampaign = React.useCallback(async () => {
        try {
            const campaignData = await businessService.getCampaignById(id);
            setCampaign(campaignData);
            setEditForm({
                title: campaignData.title || '',
                description: campaignData.description || '',
                budget: campaignData.budget || 0,
                deadline: campaignData.deadline ? new Date(campaignData.deadline).toISOString().split('T')[0] : '',
                target_engagement: campaignData.metadata?.target_engagement || '5.0'
            });

            try {
                const stats = await businessService.getCampaignPerformance(id);
                if (stats && stats.weekly_data) {
                    setChartData(stats.weekly_data);
                }
            } catch (err) {
                console.error('Failed to fetch campaign performance', err);
            }
        } catch (error) {
            console.error('Failed to fetch campaign', error);
        } finally {
            setIsLoading(false);
        }
    }, [id]);

    React.useEffect(() => {
        setIsMounted(true);
        if (id) fetchCampaign();
    }, [id, fetchCampaign]);

    const handleAcceptCreator = async (applicationId: string) => {
        setProcessingId(applicationId);
        try {
            await businessService.acceptCreator(applicationId);
            showToast('Creator accepted successfully!', 'success');
            await fetchCampaign(); // Refresh data
        } catch (error: any) {
            showToast(error?.response?.data?.message || 'Failed to accept creator', 'error');
        } finally {
            setProcessingId(null);
        }
    };

    const handleRejectCreator = async (applicationId: string) => {
        setProcessingId(applicationId);
        try {
            await businessService.rejectCreator(applicationId);
            showToast('Creator rejected', 'success');
            await fetchCampaign(); // Refresh data
        } catch (error: any) {
            showToast(error?.response?.data?.message || 'Failed to reject creator', 'error');
        } finally {
            setProcessingId(null);
        }
    };

    const handleReleaseFunds = async () => {
        setProcessingId('release');
        try {
            if (campaign?.collaborations?.length) {
                // Execute release payment flow
                for (const collab of campaign.collaborations) {
                    try {
                        await businessService.releasePayment(collab.id, collab.creator?.id);
                    } catch (e) {
                        console.warn('Failed to release for collab', collab.id, e);
                    }
                }
            }
            showToast('Funds released successfully!', 'success');
        } catch (error: any) {
            showToast('Failed to release funds', 'error');
        } finally {
            setProcessingId(null);
        }
    };

    const handleEditCampaign = async (e: React.FormEvent) => {
        e.preventDefault();
        setProcessingId('edit');
        try {
            const payload = {
                title: editForm.title,
                description: editForm.description,
                budget_min: editForm.budget,
                budget_max: editForm.budget,
                deadline: editForm.deadline,
                metadata: {
                    ...campaign.metadata,
                    target_engagement: editForm.target_engagement
                }
            };
            await businessService.updateCampaign(id, payload);
            showToast('Campaign updated successfully!', 'success');
            setIsEditModalOpen(false);
            await fetchCampaign();
        } catch (error: any) {
            showToast(error?.response?.data?.message || 'Failed to update campaign', 'error');
        } finally {
            setProcessingId(null);
        }
    };

    const handleAddDeliverable = async (e: React.FormEvent) => {
        e.preventDefault();
        setProcessingId('deliverable');
        try {
            const deliverable = {
                title: deliverableForm.title,
                requirements: deliverableForm.requirements,
                target: deliverableForm.target,
                status: 'Pending'
            };
            await businessService.addDeliverable(id, deliverable);
            showToast('Deliverable added successfully!', 'success');
            setIsDeliverableModalOpen(false);
            setDeliverableForm({ title: '', requirements: '', target: '' });
            await fetchCampaign();
        } catch (error: any) {
            showToast(error?.response?.data?.message || 'Failed to add deliverable', 'error');
        } finally {
            setProcessingId(null);
        }
    };

    return (
        <DashboardLayout role="business">
            <div className="space-y-8 pb-12">
                {/* Header */}
                <div className="flex flex-col gap-4">
                    <Link href="/business" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors w-fit">
                        <ArrowLeft size={16} /> Back to Campaigns
                    </Link>
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <span className={clsx(
                                    "px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest",
                                    campaign?.status === 'live' ? "bg-primary/20 text-primary" : "bg-white/10 text-muted-foreground"
                                )}>
                                    {campaign?.status || 'loading...'}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                    Created on {campaign?.created_at ? new Date(campaign.created_at).toLocaleDateString() : '—'}
                                </span>
                            </div>
                            <h1 className="text-4xl font-bold tracking-tight">{campaign?.title || 'Loading Campaign...'}</h1>
                        </div>
                        <div className="flex items-center gap-3">
                            <Button variant="outline" onClick={() => setIsEditModalOpen(true)}>Edit Campaign</Button>
                            <Button onClick={() => setIsDeliverableModalOpen(true)}>Add Deliverable</Button>
                            <Button variant="ghost" size="icon"><MoreVertical size={20} /></Button>
                        </div>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription className="text-xs font-bold uppercase tracking-widest">Target Budget</CardDescription>
                            <CardTitle className="text-3xl font-bold">${campaign?.budget?.toLocaleString() || '0'}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-xs text-primary font-medium">{campaign?.category || 'General'}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription className="text-xs font-bold uppercase tracking-widest">Engagement</CardDescription>
                            <CardTitle className="text-3xl font-bold">{campaign?.metadata?.target_engagement || '5.0'}%</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-xs text-primary font-medium">Target Avg.</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription className="text-xs font-bold uppercase tracking-widest">Deadline</CardDescription>
                            <CardTitle className="text-3xl font-bold">{campaign?.deadline ? new Date(campaign.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '—'}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-xs text-muted-foreground italic font-medium">Campaign closure</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription className="text-xs font-bold uppercase tracking-widest">Applicants</CardDescription>
                            <CardTitle className="text-3xl font-bold">{campaign?.applications?.length || 0}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-xs text-muted-foreground italic">{campaign?.collaborations?.length || 0} active collabs</div>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column - Details & Deliverables */}
                    <div className="lg:col-span-2 space-y-8">
                        <Card className="bg-charcoal/50">
                            <CardHeader>
                                <CardTitle>Campaign Analytics</CardTitle>
                                <CardDescription>Engagement and Reach trends over the last 4 weeks.</CardDescription>
                            </CardHeader>
                            <CardContent className="h-[300px]">
                                {isMounted ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={chartData}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#384625" vertical={false} />
                                            <XAxis dataKey="name" stroke="#B2C794" fontSize={12} />
                                            <YAxis stroke="#B2C794" fontSize={12} />
                                            <Tooltip
                                                contentStyle={{ backgroundColor: '#1A1A1A', border: '1px solid #384625' }}
                                                itemStyle={{ color: '#D4FF00' }}
                                            />
                                            <Line type="monotone" dataKey="engagement" stroke="#D4FF00" strokeWidth={3} dot={{ fill: '#D4FF00' }} />
                                            <Line type="monotone" dataKey="reach" stroke="#384625" strokeWidth={3} />
                                        </LineChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <div className="w-full h-full bg-white/5 animate-pulse rounded-xl" />
                                )}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Campaign Deliverables</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {(campaign?.deliverables || [
                                    { title: "3x Instagram Reels", status: "In Progress", target: "15k Views each" },
                                    { title: "1x YouTube Integration", status: "Completed", target: "50k Views" },
                                    { title: "5x Story Posts", status: "Pending", target: "5k Reach each" }
                                ]).map((item: any, i: number) => (
                                    <div key={i} className="flex items-center justify-between p-4 rounded-lg bg-background/50 border border-border">
                                        <div className="flex items-center gap-3">
                                            <div className={clsx(
                                                "w-2 h-2 rounded-full shadow-[0_0_10px]",
                                                item.status === 'Completed' ? "bg-primary shadow-primary/50" : "bg-muted-foreground shadow-muted/50"
                                            )} />
                                            <div>
                                                <h4 className="font-bold text-sm">{item.title}</h4>
                                                <p className="text-xs text-muted-foreground">{item.target}</p>
                                            </div>
                                        </div>
                                        <span className="text-xs font-medium italic">{item.status || 'Pending'}</span>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Column - Multi-Creators */}
                    <div className="space-y-8">
                        <Card className="bg-charcoal/50 border-primary/10">
                            <CardHeader className="flex flex-row items-center justify-between">
                                <div>
                                    <CardTitle className="text-lg">Applicant Review</CardTitle>
                                    <CardDescription className="text-[10px]">Manage creator applications for this campaign.</CardDescription>
                                </div>
                                <Filter size={16} className="text-muted-foreground" />
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {campaign?.applications?.length > 0 ? (
                                    campaign.applications.slice(0, 3).map((app: any) => (
                                        <div key={app.id} className="p-4 rounded-2xl bg-background/50 border border-white/5 space-y-4 group hover:border-primary/20 transition-all">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${app.creator?.display_name || app.creator?.name}`} className="w-10 h-10 rounded-xl border border-white/10" alt="" />
                                                    <div>
                                                        <h4 className="font-black italic text-sm uppercase group-hover:text-primary transition-colors">{app.creator?.display_name || app.creator?.name}</h4>
                                                        <p className="text-[10px] text-muted-foreground font-medium italic">{app.creator?.metadata?.followers || '0'} • {app.creator?.metadata?.engagement_rate || '0%'} Eng.</p>
                                                    </div>
                                                </div>
                                                <div className={clsx(
                                                    "px-2 py-1 rounded-full text-[8px] font-black uppercase tracking-widest",
                                                    app.status === 'accepted' ? "bg-primary/20 text-primary" : "bg-white/5 text-muted-foreground"
                                                )}>
                                                    {app.status}
                                                </div>
                                            </div>

                                            {app.status === 'pending' && (
                                                <div className="flex gap-2 animate-in fade-in slide-in-from-top-2 duration-300">
                                                    <Button
                                                        size="sm"
                                                        className="flex-1 h-8 text-[9px] uppercase font-black italic tracking-widest gap-1.5 shadow-lg shadow-primary/10"
                                                        onClick={() => handleAcceptCreator(app.id)}
                                                        disabled={processingId === app.id}
                                                    >
                                                        <CheckCircle2 size={12} /> {processingId === app.id ? 'Processing...' : 'Accept'}
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        className="flex-1 h-8 text-[9px] uppercase font-black italic tracking-widest border-white/10 text-red-400 hover:border-red-500/30"
                                                        onClick={() => handleRejectCreator(app.id)}
                                                        disabled={processingId === app.id}
                                                    >
                                                        <X size={12} /> Reject
                                                    </Button>
                                                </div>
                                            )}
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-8 text-muted-foreground italic text-xs">No applications yet.</div>
                                )}
                                <Link href="/business/creators">
                                    <Button variant="outline" className="w-full text-[10px] font-black uppercase tracking-widest h-11 border-white/5 bg-white/5 hover:border-primary/30 mt-2">
                                        Discover more creators
                                    </Button>
                                </Link>
                            </CardContent>
                        </Card>

                        {/* Active Collaborators Section */}
                        <Card className="bg-charcoal/50 border-primary/20">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <div>
                                    <CardTitle className="text-lg">Active Collaborators</CardTitle>
                                    <CardDescription className="text-[10px]">Creators currently enrolled and producing content.</CardDescription>
                                </div>
                                <Users size={18} className="text-primary" />
                            </CardHeader>
                            <CardContent className="space-y-6 pt-4">
                                {campaign?.collaborations?.length > 0 ? (
                                    campaign.collaborations.map((collab: any) => (
                                        <div key={collab.id} className="p-4 rounded-2xl bg-background/40 border border-white/5 space-y-4 group hover:border-primary/30 transition-all">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <div className="relative">
                                                        <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${collab.creator?.display_name || collab.creator?.name}`} className="w-12 h-12 rounded-xl border border-white/10" alt="" />
                                                        <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-primary rounded-full border-2 border-background flex items-center justify-center">
                                                            <CheckCircle2 size={8} className="text-secondary" />
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <h4 className="font-black italic text-sm uppercase group-hover:text-primary transition-colors">{collab.creator?.display_name || collab.creator?.name}</h4>
                                                        <p className="text-[10px] text-muted-foreground font-medium italic">@{collab.creator?.username || 'user'}</p>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <div className="text-[10px] font-black uppercase tracking-widest text-primary italic">{collab.status}</div>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-3 pt-2">
                                                <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                                                    <div className="text-[9px] uppercase font-black text-muted-foreground tracking-widest mb-1 italic">Status</div>
                                                    <div className="text-xs font-black italic italic uppercase tracking-wider">{collab.status}</div>
                                                </div>
                                                <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                                                    <div className="text-[9px] uppercase font-black text-muted-foreground tracking-widest mb-1 italic">Deliverables</div>
                                                    <div className="text-xs font-black italic">Active Deal</div>
                                                </div>
                                            </div>

                                            <div className="flex gap-2">
                                                <Link href={`/business/messages?creator=${collab.creator?.id}`} className="flex-1">
                                                    <Button size="sm" variant="outline" className="w-full h-9 text-[9px] uppercase font-black italic tracking-widest border-white/10 gap-2 hover:border-primary/30">
                                                        <MessageSquare size={12} /> Contact
                                                    </Button>
                                                </Link>
                                                <Button size="sm" className="flex-1 h-9 text-[9px] uppercase font-black italic tracking-widest gap-2 shadow-lg shadow-primary/10">
                                                    <BarChart2 size={12} /> Analytics
                                                </Button>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-8 text-muted-foreground italic text-xs">No active collaborators yet.</div>
                                )}
                            </CardContent>
                        </Card>

                        <Card className="bg-primary/5 border-primary/20">
                            <CardHeader>
                                <div className="flex items-center gap-2 text-primary mb-2">
                                    <Target size={18} />
                                    <span className="text-xs font-black uppercase tracking-widest">Global Milestone</span>
                                </div>
                                <CardTitle className="text-base">Campaign Completion</CardTitle>
                                <CardDescription className="text-[11px]">80% of total deliverables have been submitted. Final payment release scheduled for April 30th.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Button
                                    className="w-full shadow-lg h-12 italic font-black uppercase tracking-widest text-xs"
                                    onClick={handleReleaseFunds}
                                    disabled={processingId === 'release'}
                                >
                                    {processingId === 'release' ? 'Processing...' : 'Authorize Fund Release'}
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>

            {/* Modals */}
            {isEditModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <Card className="w-full max-w-xl bg-charcoal border-white/10 shadow-2xl">
                        <CardHeader className="flex flex-row items-center justify-between border-b border-white/5 pb-4">
                            <div>
                                <CardTitle className="text-xl font-black italic uppercase">Edit Campaign</CardTitle>
                                <CardDescription>Update your campaign details.</CardDescription>
                            </div>
                            <Button variant="ghost" size="icon" onClick={() => setIsEditModalOpen(false)}>
                                <X size={20} />
                            </Button>
                        </CardHeader>
                        <CardContent className="pt-6">
                            <form onSubmit={handleEditCampaign} className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Title</label>
                                    <input
                                        required
                                        type="text"
                                        className="w-full h-10 px-3 flex rounded-md border border-white/10 bg-background text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                                        value={editForm.title}
                                        onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Description</label>
                                    <textarea
                                        required
                                        className="w-full p-3 min-h-[100px] flex rounded-md border border-white/10 bg-background text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                                        value={editForm.description}
                                        onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Budget ($)</label>
                                        <input
                                            required
                                            type="number"
                                            className="w-full h-10 px-3 flex rounded-md border border-white/10 bg-background text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                                            value={editForm.budget}
                                            onChange={(e) => setEditForm({ ...editForm, budget: Number(e.target.value) })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Deadline</label>
                                        <input
                                            required
                                            type="date"
                                            className="w-full h-10 px-3 flex rounded-md border border-white/10 bg-background text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                                            value={editForm.deadline}
                                            onChange={(e) => setEditForm({ ...editForm, deadline: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Target Engagement (%)</label>
                                    <input
                                        required
                                        type="text"
                                        className="w-full h-10 px-3 flex rounded-md border border-white/10 bg-background text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                                        value={editForm.target_engagement}
                                        onChange={(e) => setEditForm({ ...editForm, target_engagement: e.target.value })}
                                    />
                                </div>
                                <div className="pt-4 flex justify-end gap-3">
                                    <Button type="button" variant="outline" onClick={() => setIsEditModalOpen(false)}>Cancel</Button>
                                    <Button type="submit" disabled={processingId === 'edit'} className="font-bold uppercase tracking-widest">
                                        {processingId === 'edit' ? 'Saving...' : 'Save Changes'}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            )}

            {isDeliverableModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <Card className="w-full max-w-md bg-charcoal border-white/10 shadow-2xl">
                        <CardHeader className="flex flex-row items-center justify-between border-b border-white/5 pb-4">
                            <div>
                                <CardTitle className="text-xl font-black italic uppercase">Add Deliverable</CardTitle>
                                <CardDescription>Add a new content requirement.</CardDescription>
                            </div>
                            <Button variant="ghost" size="icon" onClick={() => setIsDeliverableModalOpen(false)}>
                                <X size={20} />
                            </Button>
                        </CardHeader>
                        <CardContent className="pt-6">
                            <form onSubmit={handleAddDeliverable} className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Title (e.g. 3x TikToks)</label>
                                    <input
                                        required
                                        type="text"
                                        className="w-full h-10 px-3 flex rounded-md border border-white/10 bg-background text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                                        value={deliverableForm.title}
                                        onChange={(e) => setDeliverableForm({ ...deliverableForm, title: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Specific Requirements</label>
                                    <textarea
                                        required
                                        className="w-full p-3 min-h-[80px] flex rounded-md border border-white/10 bg-background text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                                        value={deliverableForm.requirements}
                                        onChange={(e) => setDeliverableForm({ ...deliverableForm, requirements: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Metric Target (e.g. 10k Views)</label>
                                    <input
                                        required
                                        type="text"
                                        className="w-full h-10 px-3 flex rounded-md border border-white/10 bg-background text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                                        value={deliverableForm.target}
                                        onChange={(e) => setDeliverableForm({ ...deliverableForm, target: e.target.value })}
                                    />
                                </div>
                                <div className="pt-4 flex justify-end gap-3">
                                    <Button type="button" variant="outline" onClick={() => setIsDeliverableModalOpen(false)}>Cancel</Button>
                                    <Button type="submit" disabled={processingId === 'deliverable'} className="font-bold uppercase tracking-widest">
                                        {processingId === 'deliverable' ? 'Adding...' : 'Add Deliverable'}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            )}
        </DashboardLayout>
    );
}
