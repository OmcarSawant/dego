"use client";

import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
    BrainCircuit,
    Sparkles,
    ArrowLeft,
    Copy,
    Send,
    Zap,
    Target,
    PenTool,
    Rocket,
    ShieldCheck
} from 'lucide-react';
import { useToast } from '@/components/ui/Toast';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { businessService } from '@/lib/services/businessService';

export default function AiBriefPage() {
    const { showToast } = useToast();
    const params = useParams();
    const campaignId = String(params?.id || '');
    const [campaign, setCampaign] = useState<any>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [briefGenerated, setBriefGenerated] = useState(false);

    React.useEffect(() => {
        if (!campaignId) return;
        businessService.getCampaignById(campaignId).then(setCampaign).catch(() => {});
    }, [campaignId]);

    const generateBrief = async () => {
        setIsGenerating(true);
        try {
            if (campaignId && !campaign) {
                const data = await businessService.getCampaignById(campaignId);
                setCampaign(data);
            }
            setBriefGenerated(true);
            showToast("AI Content Brief generated from campaign details!", "success");
        } catch {
            showToast("Failed to load campaign details for brief", "error");
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <DashboardLayout role="business">
            <div className="max-w-5xl mx-auto space-y-8 pb-12">
                <Link href="/business" className="text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors flex items-center gap-2">
                    <ArrowLeft size={14} /> Campaign Dashboard
                </Link>

                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-1">
                        <h1 className="text-4xl font-black italic tracking-tight uppercase flex items-center gap-3">
                            AI Content <span className="text-primary">Briefing</span>
                        </h1>
                        <p className="text-muted-foreground font-medium italic">Transforming campaign goals into viral content structures.</p>
                    </div>
                    {!briefGenerated && (
                        <Button
                            onClick={generateBrief}
                            disabled={isGenerating}
                            className="h-14 px-8 italic font-black uppercase tracking-widest gap-2 shadow-2xl shadow-primary/20 relative overflow-hidden group"
                        >
                            <div className="absolute inset-0 bg-gradient-to-r from-primary via-forest to-primary opacity-0 group-hover:opacity-100 transition-opacity animate-pulse" />
                            <span className="relative flex items-center gap-2">
                                {isGenerating ? "Synthesizing..." : "Generate AI Brief"} <BrainCircuit size={20} className={isGenerating ? "animate-spin" : ""} />
                            </span>
                        </Button>
                    )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Inputs */}
                    <div className="lg:col-span-1 space-y-6">
                        <Card className="bg-charcoal/50 border-forest/10 p-6 space-y-4">
                            <h3 className="font-black italic uppercase text-xs text-primary flex items-center gap-2">
                                <Target size={14} /> Campaign Goal
                            </h3>
                            <textarea
                                className="w-full bg-background border border-white/5 rounded-xl p-4 text-sm font-medium italic outline-none focus:border-primary min-h-[120px] resize-none"
                                placeholder="e.g. Launching a new eco-friendly pre-workout. Focus on energy and sustainability."
                                defaultValue="Launching the Elite Performance pre-workout. Target audience is Gen-Z fitness enthusiasts. Needs to be high energy, urban aesthetic."
                            />

                            <div className="space-y-4 pt-4">
                                <h3 className="font-black italic uppercase text-xs text-primary flex items-center gap-2">
                                    <PenTool size={14} /> Tone of Voice
                                </h3>
                                <div className="grid grid-cols-2 gap-2">
                                    {['Hype', 'Cinematic', 'Educational', 'Raw'].map(tone => (
                                        <button key={tone} className="px-3 py-2 rounded-lg bg-white/5 border border-white/5 text-[10px] font-black uppercase text-muted-foreground hover:border-primary hover:text-primary transition-all">
                                            {tone}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="pt-4">
                                <h3 className="font-black italic uppercase text-xs text-primary flex items-center gap-2">
                                    <Rocket size={14} /> Key Deliverable
                                </h3>
                                <select className="w-full bg-background border border-white/5 rounded-xl p-4 text-sm font-medium italic outline-none focus:border-primary mt-2">
                                    <option>3x Instagram Reels</option>
                                    <option>1x TikTok Series</option>
                                    <option>YouTube Integration</option>
                                </select>
                            </div>
                        </Card>
                    </div>

                    {/* Output */}
                    <div className="lg:col-span-2">
                        {!briefGenerated && !isGenerating ? (
                            <div className="h-full min-h-[400px] border-2 border-dashed border-forest/10 rounded-2xl flex flex-col items-center justify-center space-y-4 opacity-50">
                                <Sparkles size={48} className="text-primary" />
                                <p className="font-black italic uppercase text-sm">Waiting for input intelligence...</p>
                            </div>
                        ) : isGenerating ? (
                            <div className="h-full min-h-[400px] bg-charcoal/20 backdrop-blur rounded-2xl flex flex-col items-center justify-center p-12 space-y-8">
                                <div className="relative">
                                    <div className="w-24 h-24 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                                    <BrainCircuit className="absolute inset-0 m-auto text-primary" size={32} />
                                </div>
                                <div className="text-center space-y-2">
                                    <h4 className="text-2xl font-black italic uppercase tracking-wider">Analyzing Creator Style</h4>
                                    <p className="text-muted-foreground text-sm font-medium italic">Optimizing for engagement algorithms...</p>
                                </div>
                            </div>
                        ) : (
                            <Card className="bg-charcoal/80 backdrop-blur-2xl border-primary/20 p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
                                <div className="flex items-center justify-between border-b border-white/5 pb-6">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center text-primary">
                                            <Zap size={20} fill="currentColor" />
                                        </div>
                                        <div>
                                            <h3 className="font-black italic uppercase text-xl">Cinematic Performance Brief</h3>
                                            <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest flex items-center gap-2">
                                                <ShieldCheck size={12} className="text-primary" /> Algorithmic Optimization: 94%
                                            </p>
                                        </div>
                                    </div>
                                    <Button variant="outline" size="sm" className="gap-2 h-10 italic uppercase font-black text-[10px] border-white/10" onClick={() => showToast("Copied to clipboard", "info")}>
                                        <Copy size={14} /> Copy Brief
                                    </Button>
                                </div>

                                <div className="space-y-6">
                                    <section className="space-y-3">
                                        <h4 className="text-[10px] font-black uppercase tracking-widest text-primary italic">Visual Hook (0:00 - 0:03)</h4>
                                        <p className="bg-white/5 p-4 rounded-xl text-sm font-medium border border-white/5 italic">
                                            Rapid-cut close-up of product seal breaking, followed by high-speed urban sprinting in shadow. Text overlay: "THE ENERGY YOU CAN'T HIDE."
                                        </p>
                                    </section>

                                    <section className="space-y-3">
                                        <h4 className="text-[10px] font-black uppercase tracking-widest text-primary italic">Story Beats</h4>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                                                <div className="font-bold text-xs mb-1 italic">Middle Sequence</div>
                                                <p className="text-xs text-muted-foreground italic leading-relaxed">Cross-modal montage of training + desk-work to show sustained energy without the crash.</p>
                                            </div>
                                            <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                                                <div className="font-bold text-xs mb-1 italic">The Payload</div>
                                                <p className="text-xs text-muted-foreground italic leading-relaxed">Natural lighting, focus on the "Bio-Active" ingredient claim. Raw aesthetic.</p>
                                            </div>
                                        </div>
                                    </section>

                                    <section className="space-y-3">
                                        <h4 className="text-[10px] font-black uppercase tracking-widest text-primary italic">Caption & CTA</h4>
                                        <div className="bg-background/50 p-4 border-l-2 border-primary rounded-r-xl">
                                            <p className="text-sm font-mono text-muted-foreground whitespace-pre-wrap">
                                                Elite performance isn&apos;t just about the peak, it&apos;s about the sustainability. ⚡️🌱 {"\n\n"}
                                                Check the link in bio for the limited drop. #ElitePerformance #DegoLaunch #FitnessLogic
                                            </p>
                                        </div>
                                    </section>
                                </div>

                                <Button className="w-full h-14 italic font-black uppercase tracking-widest gap-3 shadow-xl shadow-primary/10">
                                    Send to Creator <Send size={18} />
                                </Button>
                            </Card>
                        )}
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
