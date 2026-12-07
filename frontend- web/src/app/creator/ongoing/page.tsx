"use client";

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { BarChart3, Clock, CheckCircle2, MessageSquare, Loader2 } from 'lucide-react';
import { collaborationService, Deliverable } from '@/lib/services/collaborationService';
import { useToast } from '@/components/ui/Toast';
import { useRouter } from 'next/navigation';
import { Skeleton } from '@/components/ui/Skeleton';
import Link from 'next/link';

export default function OngoingPage() {
    const { showToast } = useToast();
    const router = useRouter();
    const [collaborations, setCollaborations] = useState<Deliverable[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [submittingId, setSubmittingId] = useState<string | null>(null);

    useEffect(() => {
        async function fetchCollaborations() {
            try {
                const data = await collaborationService.getActiveCollaborations();
                setCollaborations(data);
            } catch (error) {
                console.error('Error fetching collaborations:', error);
            } finally {
                setIsLoading(false);
            }
        }
        fetchCollaborations();
    }, []);

    const handleSubmitContent = async (collab: Deliverable) => {
        const contentUrl = prompt('Enter the URL of your submitted content:');
        if (!contentUrl) return;

        setSubmittingId(collab.id);
        try {
            await collaborationService.submitContent(collab.id, contentUrl);
            showToast('Content submitted successfully!', 'success');
            // Update local state
            setCollaborations(prev => prev.map(c =>
                c.id === collab.id ? { ...c, status: 'submitted' as const } : c
            ));
        } catch (error: any) {
            showToast(error?.response?.data?.message || 'Failed to submit content', 'error');
        } finally {
            setSubmittingId(null);
        }
    };

    return (
        <DashboardLayout role="creator">
            <div className="space-y-8 pb-12">
                <div>
                    <h1 className="text-4xl font-black italic tracking-tight uppercase">
                        Active <span className="text-primary underline underline-offset-8">Campaigns</span>
                    </h1>
                    <p className="text-muted-foreground font-medium italic mt-2">Track your progress and upcoming milestones.</p>
                </div>

                <div className="grid grid-cols-1 gap-6">
                    {isLoading ? (
                        Array(2).fill(0).map((_, i) => (
                            <Skeleton key={i} className="h-48 rounded-2xl" />
                        ))
                    ) : collaborations.length === 0 ? (
                        <Card className="bg-charcoal border-forest/10 p-12 text-center">
                            <div className="space-y-4">
                                <div className="w-16 h-16 rounded-2xl bg-forest/10 border border-primary/20 flex items-center justify-center mx-auto text-primary">
                                    <BarChart3 size={32} />
                                </div>
                                <h3 className="text-xl font-bold italic uppercase">No Active Campaigns</h3>
                                <p className="text-sm text-muted-foreground italic max-w-md mx-auto">
                                    You don&apos;t have any active collaborations yet. Browse available deals and apply to get started!
                                </p>
                                <Link href="/creator/deals">
                                    <Button className="italic font-black uppercase tracking-widest mt-4">
                                        Browse Deals
                                    </Button>
                                </Link>
                            </div>
                        </Card>
                    ) : (
                        collaborations.map((collab) => (
                            <Card key={collab.id} className="bg-charcoal border-forest/10 p-6">
                                <div className="flex flex-col lg:flex-row gap-8">
                                    <div className="flex-1 space-y-4">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <h3 className="text-2xl font-black italic uppercase tracking-tight">
                                                    {collab.campaign?.title || 'Campaign'} <span className="text-muted-foreground px-2">•</span> {collab.type}
                                                </h3>
                                                <div className="flex items-center gap-4 mt-2">
                                                    <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-primary">
                                                        <Clock size={12} /> {collab.status}
                                                    </div>
                                                    {collab.due_date && (
                                                        <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                                                            Due {new Date(collab.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <div className="flex justify-between text-xs font-bold uppercase tracking-widest italic">
                                                <span>Status</span>
                                                <span className={
                                                    collab.status === 'completed' ? 'text-primary' :
                                                        collab.status === 'submitted' ? 'text-yellow-400' :
                                                            'text-muted-foreground'
                                                }>
                                                    {collab.status === 'submitted' ? 'Awaiting Review' :
                                                        collab.status === 'completed' ? 'Completed' :
                                                            collab.status === 'revision' ? 'Revision Requested' :
                                                                'In Progress'}
                                                </span>
                                            </div>
                                            <div className="h-3 bg-white/5 rounded-full overflow-hidden border border-white/5">
                                                <div
                                                    className="h-full bg-primary shadow-[0_0_15px_rgba(212,255,0,0.5)] transition-all duration-1000"
                                                    style={{
                                                        width: collab.status === 'completed' ? '100%' :
                                                            collab.status === 'submitted' ? '80%' :
                                                                collab.status === 'revision' ? '60%' :
                                                                    '40%'
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="lg:w-80 flex flex-col gap-3 justify-center">
                                        {collab.due_date && (
                                            <div className="p-4 bg-forest/5 border border-primary/20 rounded-xl">
                                                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Due Date</p>
                                                <p className="font-bold text-sm italic">
                                                    {new Date(collab.due_date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                                                </p>
                                            </div>
                                        )}
                                        <div className="flex gap-2">
                                            {collab.status === 'active' && (
                                                <Button
                                                    className="flex-1 h-12 italic font-black uppercase tracking-widest gap-2"
                                                    onClick={() => handleSubmitContent(collab)}
                                                    disabled={submittingId === collab.id}
                                                >
                                                    {submittingId === collab.id ? (
                                                        <Loader2 size={16} className="animate-spin" />
                                                    ) : (
                                                        <CheckCircle2 size={16} />
                                                    )}
                                                    {submittingId === collab.id ? 'Submitting...' : 'Submit'}
                                                </Button>
                                            )}
                                            {collab.status === 'submitted' && (
                                                <Button
                                                    className="flex-1 h-12 italic font-black uppercase tracking-widest gap-2 bg-yellow-500/20 text-yellow-400 border border-yellow-500/30"
                                                    disabled
                                                >
                                                    <Clock size={16} /> Awaiting Review
                                                </Button>
                                            )}
                                            <Link href={`/creator/messages`}>
                                                <Button variant="outline" className="h-12 px-4">
                                                    <MessageSquare size={18} />
                                                </Button>
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        ))
                    )}
                </div>

                <Card className="bg-primary/5 border border-dashed border-primary/30 p-8 text-center md:text-left flex flex-col md:flex-row items-center gap-6">
                    <div className="w-16 h-16 rounded-2xl bg-charcoal border border-primary/20 flex items-center justify-center text-primary">
                        <BarChart3 size={32} />
                    </div>
                    <div className="flex-1">
                        <h3 className="text-xl font-bold italic uppercase">Performance Analytics</h3>
                        <p className="text-sm text-muted-foreground italic">Detailed campaign metrics are updated every 24 hours. Connect your socials for real-time tracking.</p>
                    </div>
                    <Link href="/creator/social">
                        <Button variant="outline" className="italic font-black uppercase tracking-widest px-8 h-12">
                            View Detailed Stats
                        </Button>
                    </Link>
                </Card>
            </div>
        </DashboardLayout>
    );
}
