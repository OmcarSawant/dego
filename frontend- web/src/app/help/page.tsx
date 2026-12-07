"use client";

import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
    Search, HelpCircle, Book, MessageSquare,
    ShieldCheck, Zap, ChevronRight, ExternalLink,
    Mail, LifeBuoy, FileQuestion, Globe, PlayCircle
} from 'lucide-react';
import { clsx } from 'clsx';

const FAQ_CATEGORIES = [
    { title: 'Campaigns', icon: Zap, count: 12 },
    { title: 'Payments', icon: ShieldCheck, count: 8 },
    { title: 'Workflows', icon: PlayCircle, count: 15 },
    { title: 'Security', icon: LifeBuoy, count: 6 },
];

const POPULAR_ARTICLES = [
    { title: 'How to authorize milestone releases', category: 'Finance' },
    { title: 'Setting up multi-seat team access', category: 'Admin' },
    { title: 'Integrating Instagram Business API', category: 'Social' },
    { title: 'Understanding Creator ROI Metrics', category: 'Analytics' },
];

export default function HelpCenterPage() {
    const [searchQuery, setSearchQuery] = useState('');

    return (
        <DashboardLayout role="business">
            <div className="space-y-12 pb-24 animate-in fade-in slide-in-from-bottom-4 duration-700">
                {/* Hero Section */}
                <div className="relative rounded-[40px] bg-charcoal/50 border border-white/5 p-12 overflow-hidden">
                    <div className="absolute top-0 right-0 p-12 opacity-5 rotate-12">
                        <HelpCircle size={240} className="text-primary" />
                    </div>

                    <div className="relative z-10 max-w-2xl space-y-6">
                        <div className="flex items-center gap-3">
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] bg-primary/10 text-primary px-3 py-1.5 rounded-full italic">Knowledge Terminal</span>
                        </div>
                        <h1 className="text-5xl font-black italic tracking-tighter uppercase leading-none">
                            How can we <span className="text-primary italic underline underline-offset-8">accelerate</span> your growth?
                        </h1>
                        <div className="relative mt-8">
                            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
                            <input
                                className="w-full h-16 bg-background border border-white/10 rounded-2xl pl-16 pr-6 text-sm font-medium italic outline-none focus:border-primary/50 transition-all shadow-2xl"
                                placeholder="Search the knowledge grid (e.g. 'payout schedules', 'API keys')..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>
                </div>

                {/* Categories */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {FAQ_CATEGORIES.map((cat) => (
                        <Card key={cat.title} className="bg-charcoal/50 border-white/5 p-8 group hover:border-primary/30 transition-all cursor-pointer">
                            <div className="w-12 h-12 rounded-2xl bg-primary/5 flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform">
                                <cat.icon size={24} />
                            </div>
                            <h3 className="text-lg font-black italic uppercase tracking-tight">{cat.title}</h3>
                            <p className="text-[10px] text-muted-foreground font-black uppercase mt-2">{cat.count} Articles Available</p>
                        </Card>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                    {/* Popular Articles */}
                    <div className="lg:col-span-2 space-y-6">
                        <h2 className="text-xl font-black italic uppercase flex items-center gap-3">
                            <Book size={20} className="text-primary" /> Popular Intel
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {POPULAR_ARTICLES.map((article) => (
                                <div key={article.title} className="p-6 rounded-3xl bg-white/5 border border-white/5 hover:border-white/20 transition-all group cursor-pointer flex items-center justify-between">
                                    <div>
                                        <p className="text-[9px] font-black uppercase text-primary tracking-widest mb-1">{article.category}</p>
                                        <h4 className="font-bold italic text-sm">{article.title}</h4>
                                    </div>
                                    <ChevronRight size={18} className="text-muted-foreground group-hover:text-primary transition-colors group-hover:translate-x-1" />
                                </div>
                            ))}
                        </div>

                        <Button variant="ghost" className="text-[10px] font-black uppercase tracking-widest italic gap-2 hover:bg-white/5 mt-4">
                            Browse All Documentation <ExternalLink size={14} />
                        </Button>
                    </div>

                    {/* Contact Support */}
                    <div className="space-y-6">
                        <h2 className="text-xl font-black italic uppercase flex items-center gap-3">
                            <MessageSquare size={20} className="text-primary" /> Direct Access
                        </h2>
                        <Card className="bg-primary text-secondary border-none p-8 space-y-6 relative overflow-hidden shadow-2xl">
                            <div className="absolute top-0 right-0 p-4 opacity-10">
                                <Zap size={80} fill="currentColor" />
                            </div>
                            <div>
                                <h3 className="text-2xl font-black italic uppercase leading-none">Need Live Intel?</h3>
                                <p className="text-sm font-medium mt-3 opacity-80 italic">Enterprise support is active 24/7. Connect with a success manager.</p>
                            </div>
                            <div className="space-y-3">
                                <Button className="w-full h-12 bg-secondary text-primary hover:bg-secondary/90 font-black uppercase italic tracking-widest gap-2">
                                    <Mail size={16} /> Open Ticket
                                </Button>
                                <Button variant="outline" className="w-full h-12 border-secondary/20 hover:bg-secondary/10 font-black uppercase italic tracking-widest gap-2">
                                    <Globe size={16} /> Community Portal
                                </Button>
                            </div>
                        </Card>

                        <Card className="bg-charcoal/50 border-white/5 p-6 flex items-center gap-4">
                            <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-muted-foreground">
                                <FileQuestion size={20} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black uppercase text-muted-foreground">System Status</p>
                                <p className="text-xs font-black italic text-primary">✓ All Systems Operational</p>
                            </div>
                        </Card>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
