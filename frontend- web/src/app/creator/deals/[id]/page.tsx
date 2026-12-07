"use client";

import React from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
    ArrowLeft,
    ExternalLink,
    ShieldCheck,
    Lock,
    Upload,
    Info,
    CheckCircle2,
    DollarSign,
    TrendingUp,
    MessageSquare
} from 'lucide-react';
import Link from 'next/link';
import { clsx } from 'clsx';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts';

const data = [
    { name: 'Day 1', views: 800, likes: 200 },
    { name: 'Day 2', views: 3200, likes: 1100 },
    { name: 'Day 3', views: 12000, likes: 4500 },
    { name: 'Day 4', views: 18500, likes: 6200 },
];

export default function DealDetailPage() {
    return (
        <DashboardLayout role="creator">
            <div className="space-y-8 pb-12">
                {/* Header */}
                <div className="flex flex-col gap-4">
                    <Link href="/creator" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors w-fit">
                        <ArrowLeft size={16} /> Back to Dashboard
                    </Link>
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center p-2 border border-border">
                                <img src="https://api.dicebear.com/7.x/initials/svg?seed=Nike" alt="Brand Logo" className="w-full h-full object-contain" />
                            </div>
                            <div>
                                <div className="flex items-center gap-3 mb-1">
                                    <span className="px-2.5 py-0.5 rounded-full bg-primary/20 text-primary text-[10px] font-bold uppercase tracking-widest">Active Campaign</span>
                                    <span className="text-xs text-muted-foreground">Nike • Athletics</span>
                                </div>
                                <h1 className="text-4xl font-bold tracking-tight">Summer Fitness Campaign 2024</h1>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <Button variant="outline" className="gap-2">
                                <MessageSquare size={18} /> Chat with Brand
                            </Button>
                            <Button className="gap-2">
                                <Upload size={18} /> Submit Content
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Escrow Visual Flow */}
                <Card className="bg-forest/5 border-primary/20 overflow-hidden relative">
                    <div className="absolute top-0 right-0 p-8 opacity-5">
                        <ShieldCheck size={120} className="text-primary" />
                    </div>
                    <CardHeader>
                        <div className="flex items-center gap-2 text-primary mb-2">
                            <ShieldCheck size={20} />
                            <span className="text-xs font-black uppercase tracking-widest">DEGO Secure Escrow</span>
                        </div>
                        <CardTitle>Payment Status: <span className="text-primary">Locked (In Milestone)</span></CardTitle>
                        <CardDescription className="max-w-xl italic">The brand has funded this campaign. Payments will be released automatically once each deliverable milestone is approved by the Nike Marketing Team.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-col md:flex-row items-center gap-8 py-4">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-secondary">
                                    <CheckCircle2 size={24} />
                                </div>
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Contract</p>
                                    <p className="font-bold text-white">Signed &amp; Active</p>
                                </div>
                            </div>
                            <div className="h-[2px] w-12 bg-primary/30 hidden md:block" />
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-full bg-primary/20 border border-primary flex items-center justify-center text-primary animate-pulse">
                                    <Lock size={20} />
                                </div>
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Funds</p>
                                    <p className="font-bold text-white">$12,000 Locked</p>
                                </div>
                            </div>
                            <div className="h-[2px] w-12 bg-border hidden md:block" />
                            <div className="flex items-center gap-4 opacity-50">
                                <div className="w-10 h-10 rounded-full bg-border flex items-center justify-center text-muted-foreground">
                                    <DollarSign size={20} />
                                </div>
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Release</p>
                                    <p className="font-bold text-white">Post-Approval</p>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Performance Column */}
                    <div className="lg:col-span-2 space-y-8">
                        <Card className="bg-charcoal/50">
                            <CardHeader className="flex flex-row items-center justify-between">
                                <div>
                                    <CardTitle>Post Performance</CardTitle>
                                    <CardDescription>Engagement metrics for submitted content.</CardDescription>
                                </div>
                                <div className="text-right">
                                    <p className="text-2xl font-bold text-primary">22.5k</p>
                                    <p className="text-[10px] text-muted-foreground uppercase font-bold">Total Interactions</p>
                                </div>
                            </CardHeader>
                            <CardContent className="h-[300px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={data}>
                                        <defs>
                                            <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#D4FF00" stopOpacity={0.3} />
                                                <stop offset="95%" stopColor="#D4FF00" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#384625" vertical={false} />
                                        <XAxis dataKey="name" stroke="#B2C794" fontSize={12} />
                                        <YAxis stroke="#B2C794" fontSize={12} />
                                        <Tooltip
                                            contentStyle={{ backgroundColor: '#1A1A1A', border: '1px solid #384625' }}
                                            itemStyle={{ color: '#D4FF00' }}
                                        />
                                        <Area type="monotone" dataKey="views" stroke="#D4FF00" fillOpacity={1} fill="url(#colorViews)" />
                                        <Area type="monotone" dataKey="likes" stroke="#384625" fill="#384625" fillOpacity={0.1} />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Campaign Brief & Deliverables</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="p-4 bg-background/50 border border-border rounded-xl">
                                    <h4 className="font-bold mb-2 flex items-center gap-2">
                                        <Info size={16} className="text-primary" /> The Objective
                                    </h4>
                                    <p className="text-sm text-muted-foreground leading-relaxed">
                                        The goal is to drive awareness for the new Nike Air Pegasus launch. Content should focus on urban running scenarios, emphasizing comfort and speed. Creators must include the provided trackable link in bio...
                                    </p>
                                </div>

                                <div className="space-y-4">
                                    <h4 className="text-sm font-bold uppercase tracking-widest ml-1">Requirements Checklist</h4>
                                    {[
                                        { text: "Highlight the React foam technology", req: "Essential" },
                                        { text: "Include #NikeRunning #DEGO in captions", req: "Essential" },
                                        { text: "High-resolution 4K video exports", req: "Standard" }
                                    ].map((item, i) => (
                                        <div key={i} className="flex items-center justify-between p-3 border-b border-white/5 last:border-0">
                                            <div className="flex items-center gap-3">
                                                <CheckCircle2 size={16} className="text-primary" />
                                                <span className="text-sm">{item.text}</span>
                                            </div>
                                            <span className="text-[10px] bg-forest/20 px-2 py-0.5 rounded text-primary font-bold uppercase tracking-wider">{item.req}</span>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Side Info */}
                    <div className="space-y-8">
                        <Card className="bg-charcoal/50">
                            <CardHeader>
                                <CardTitle className="text-lg">Deal Timeline</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {[
                                    { label: "Deal Proposed", date: "Apr 10, 2024", done: true },
                                    { label: "Content Creation", date: "Apr 15 - 20, 2024", done: true },
                                    { label: "Brand Review", date: "Current Phase", active: true },
                                    { label: "Payment Release", date: "Estimated Apr 25", next: true }
                                ].map((item, i) => (
                                    <div key={i} className="flex gap-4 relative">
                                        {i !== 3 && <div className="absolute left-[9px] top-6 bottom-[-24px] w-[2px] bg-border" />}
                                        <div className={clsx(
                                            "w-5 h-5 rounded-full z-10 flex items-center justify-center shrink-0 mt-0.5",
                                            item.done ? "bg-primary text-secondary" : item.active ? "bg-primary/20 border-2 border-primary text-primary shadow-[0_0_10px_rgba(212,255,0,0.3)]" : "bg-card border-2 border-border"
                                        )}>
                                            {item.done && <CheckCircle2 size={12} />}
                                        </div>
                                        <div>
                                            <p className={clsx("text-sm font-bold", item.active && "text-primary")}>{item.label}</p>
                                            <p className="text-[11px] text-muted-foreground">{item.date}</p>
                                        </div>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>

                        <Card className="bg-primary/10 border-primary/20 p-6 flex flex-col items-center text-center space-y-4">
                            <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center text-secondary shadow-xl">
                                <TrendingUp size={32} />
                            </div>
                            <div>
                                <h4 className="font-bold text-lg leading-tight italic uppercase">Boost your <br /> Engagement</h4>
                                <p className="text-xs text-muted-foreground mt-2 px-2">Creators following our premium media kit guide see a 40% higher approval rate from brands.</p>
                            </div>
                            <Button variant="outline" className="w-full border-primary/40 text-[10px] uppercase font-bold tracking-widest h-10">Upload Media Kit</Button>
                        </Card>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
