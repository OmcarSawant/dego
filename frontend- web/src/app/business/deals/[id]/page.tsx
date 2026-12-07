"use client";

import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
    CheckCircle2,
    Clock,
    ShieldCheck,
    DollarSign,
    ArrowLeft,
    Calendar,
    Layers,
    Zap
} from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useToast } from '@/components/ui/Toast';
import { businessService } from '@/lib/services/businessService';

export default function DealDetailPage() {
    const { showToast } = useToast();
    const params = useParams();
    const dealId = String(params?.id || '');
    const [collab, setCollab] = useState<any>(null);
    const [milestones, setMilestones] = useState([
        { id: 1, name: 'Initial Concepts & Script', amount: 300, status: 'Released', released: true },
        { id: 2, name: 'First Draft Delivery', amount: 500, status: 'Completed', released: false },
        { id: 3, name: 'Final Reel Upload', amount: 400, status: 'Pending', released: false },
    ]);
    const [isReleasing, setIsReleasing] = useState<number | null>(null);

    React.useEffect(() => {
        const loadDeal = async () => {
            try {
                const collabs = await businessService.getCollaborations();
                const found = collabs.find((c: any) => String(c.id) === dealId) || collabs[0];
                if (found) {
                    setCollab(found);
                }
            } catch (err) {
                console.error('Failed to load deal details:', err);
            }
        };
        loadDeal();
    }, [dealId]);

    const releaseMilestone = async (id: number) => {
        setIsReleasing(id);
        try {
            if (collab?.escrow_id && collab?.creator_id) {
                await businessService.releasePayment(collab.escrow_id, collab.creator_id);
            } else {
                throw new Error('No funded escrow linked to this deal yet');
            }
            setMilestones(prev => prev.map(m => m.id === id ? { ...m, status: 'Released', released: true } : m));
            showToast("Funds released from escrow!", "success");
        } catch (error: any) {
            showToast(error?.response?.data?.message || error?.message || "Failed to release funds", "error");
        } finally {
            setIsReleasing(null);
        }
    };

    const total = milestones.reduce((sum, m) => sum + m.amount, 0);
    const released = milestones.filter(m => m.released).reduce((sum, m) => sum + m.amount, 0);

    return (
        <DashboardLayout role="business">
            <div className="space-y-8 pb-12">
                <Link href="/business" className="text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors flex items-center gap-2">
                    <ArrowLeft size={14} /> Back to Dashboard
                </Link>

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-1">
                        <div className="flex items-center gap-3">
                            <h1 className="text-4xl font-black italic tracking-tight uppercase">Summer <span className="text-primary">Athletics</span></h1>
                            <span className="px-3 py-1 bg-primary text-secondary text-[10px] font-black uppercase tracking-widest rounded-full">Active Deal</span>
                        </div>
                        <p className="text-muted-foreground">Collaborating with **Felix Athletics** for Urban Cinematics.</p>
                    </div>
                    <div className="flex gap-4">
                        <Button variant="outline" className="h-12 border-white/10 italic font-black uppercase text-xs">Full Contract</Button>
                        <Button className="h-12 italic font-black uppercase text-xs px-8">Message Creator</Button>
                    </div>
                </div>

                {/* Financial Overview */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="bg-charcoal border-forest/20 p-6 relative overflow-hidden group">
                        <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Total Deal Value</div>
                        <div className="text-3xl font-black italic mt-1">${total}</div>
                        <DollarSign size={40} className="absolute -right-2 -bottom-2 opacity-5 text-primary group-hover:opacity-10 transition-opacity" />
                    </Card>
                    <Card className="bg-charcoal border-forest/20 p-6 relative overflow-hidden group">
                        <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Released to Creator</div>
                        <div className="text-3xl font-black italic mt-1 text-primary">${released}</div>
                        <CheckCircle2 size={40} className="absolute -right-2 -bottom-2 opacity-5 text-primary group-hover:opacity-10 transition-opacity" />
                    </Card>
                    <Card className="bg-charcoal border-forest/20 p-6 relative overflow-hidden group border-dashed">
                        <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Remaining in Escrow</div>
                        <div className="text-3xl font-black italic mt-1">${total - released}</div>
                        <ShieldCheck size={40} className="absolute -right-2 -bottom-2 opacity-5 text-primary group-hover:opacity-10 transition-opacity" />
                    </Card>
                </div>

                {/* Milestone Orchestrator */}
                <div className="space-y-6">
                    <h2 className="text-2xl font-black italic tracking-tight uppercase flex items-center gap-3">
                        <Layers className="text-primary" size={24} /> Milestone Orchestrator
                    </h2>

                    <div className="space-y-4">
                        {milestones.map((milestone) => (
                            <Card key={milestone.id} className={`bg-charcoal/50 border-forest/10 hover:border-forest/30 transition-all p-6 ${milestone.released ? 'border-primary/20' : ''}`}>
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                    <div className="flex items-center gap-4">
                                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${milestone.released ? 'bg-primary/20 border-primary text-primary' : 'bg-forest/5 border-forest/10 text-muted-foreground'}`}>
                                            {milestone.released ? <CheckCircle2 size={24} /> : <Clock size={24} />}
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-lg">{milestone.name}</h4>
                                            <div className="flex items-center gap-3 mt-1">
                                                <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 bg-white/5 rounded text-muted-foreground">Step {milestone.id}</span>
                                                <span className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-1">
                                                    <DollarSign size={10} /> {milestone.amount} CAD
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-4">
                                        {milestone.released ? (
                                            <div className="flex flex-col items-end">
                                                <div className="text-[10px] font-black uppercase tracking-widest text-primary">RELEASED</div>
                                                <div className="text-[8px] text-muted-foreground font-medium">Tx: DEGO-8821-{milestone.id}</div>
                                            </div>
                                        ) : (
                                            <div className="flex gap-3">
                                                <Button variant="ghost" className="h-12 italic font-black uppercase text-[10px] border border-white/5 hover:bg-white/5">Request Revision</Button>
                                                <Button
                                                    className="h-12 italic font-black uppercase text-[10px] px-6 shadow-lg shadow-primary/10"
                                                    onClick={() => releaseMilestone(milestone.id)}
                                                    disabled={isReleasing === milestone.id}
                                                >
                                                    {isReleasing === milestone.id ? 'Processing...' : `Release $${milestone.amount}`}
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                </div>

                {/* Compliance Footer */}
                <div className="bg-primary/5 border border-dashed border-primary/20 rounded-2xl p-8 flex items-center gap-6">
                    <ShieldCheck size={40} className="text-primary opacity-50" />
                    <div className="space-y-1">
                        <h4 className="font-bold text-sm uppercase">DEGO Escrow compliance</h4>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                            All milestone releases are final and subject to our Service Agreement. Funds released are instantly available to the creator's wallet.
                        </p>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
