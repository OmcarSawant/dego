"use client";

import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
    Download, Share2, Zap, Users, TrendingUp, Eye, Heart,
    Instagram, Globe, Star, BarChart3, CheckCircle2,
    Palette, Link2, Copy
} from 'lucide-react';
import { useToast } from '@/components/ui/Toast';

const MEDIA_KIT = {
    name: 'Felix Athletics',
    handle: '@felixathletics',
    niche: 'Sports & Fitness',
    bio: 'Premium athlete & content creator. Authentic gear reviews, training breakdowns, and lifestyle content.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
    stats: [
        { label: 'Followers', value: '142K', icon: Users, color: 'text-primary' },
        { label: 'Avg Views', value: '84K', icon: Eye, color: 'text-blue-400' },
        { label: 'Eng. Rate', value: '7.8%', icon: Heart, color: 'text-pink-400' },
        { label: 'Avg Rating', value: '4.9★', icon: Star, color: 'text-yellow-400' },
    ],
    platforms: [
        { name: 'Instagram', followers: '98K', handle: '@felixathletics', growth: '+2.4K/mo' },
        { name: 'TikTok', followers: '44K', handle: '@felixfit', growth: '+5.1K/mo' },
        { name: 'YouTube', followers: '12K', handle: 'Felix Athletics', growth: '+890/mo' },
    ],
    pastBrands: ['Nike', 'Under Armour', 'Myprotein', 'Garmin'],
    niches: ['Fitness', 'Athleisure', 'Nutrition', 'Outdoor Sports'],
    rates: [
        { type: 'Instagram Reel (60s)', price: '$2,500' },
        { type: 'Story Set (5 slides)', price: '$800' },
        { type: 'TikTok Video', price: '$1,800' },
        { type: 'YouTube Integration', price: '$3,500' },
        { type: 'Full Campaign Package', price: 'From $8,000' },
    ],
};

const THEMES = [
    { name: 'Neon', active: true, primary: '#D4FF00', bg: '#0f0f0f' },
    { name: 'Ocean', active: false, primary: '#00D4FF', bg: '#0a1a2e' },
    { name: 'Ember', active: false, primary: '#FF6B00', bg: '#1a0a00' },
    { name: 'Pure', active: false, primary: '#FFFFFF', bg: '#111111' },
];

export default function CreatorMediaKitPage() {
    const { showToast } = useToast();
    const [activeTheme, setActiveTheme] = useState(0);
    const [copying, setCopying] = useState(false);

    const handleCopyLink = () => {
        setCopying(true);
        navigator.clipboard.writeText(`https://dego.ai/kit/${MEDIA_KIT.handle}`).catch(() => { });
        showToast('Media kit link copied to clipboard!', 'success');
        setTimeout(() => setCopying(false), 2000);
    };

    const handleExport = () => {
        if (typeof window !== 'undefined') {
            window.print();
        }
        showToast('Print / Save as PDF opened!', 'success');
    };

    return (
        <DashboardLayout role="creator">
            <div className="space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <h1 className="text-4xl font-black italic uppercase tracking-tight">
                            Media <span className="text-primary underline">Kit</span>
                        </h1>
                        <p className="text-muted-foreground mt-2 font-medium italic">Your portable creator identity. Share with brands instantly.</p>
                    </div>
                    <div className="flex gap-3">
                        <Button variant="outline" className="h-12 px-5 italic font-black uppercase text-xs border-white/10 gap-2" onClick={handleCopyLink}>
                            {copying ? <CheckCircle2 size={16} className="text-primary" /> : <Copy size={16} />}
                            {copying ? 'Copied!' : 'Copy Link'}
                        </Button>
                        <Button className="h-12 px-8 italic font-black uppercase tracking-widest gap-2 shadow-xl shadow-primary/20" onClick={handleExport}>
                            <Download size={18} /> Export PDF
                        </Button>
                    </div>
                </div>

                {/* Theme Selector */}
                <div className="flex items-center gap-3">
                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2"><Palette size={12} /> Theme:</span>
                    {THEMES.map((theme, i) => (
                        <button
                            key={theme.name}
                            onClick={() => setActiveTheme(i)}
                            className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-bold uppercase tracking-widest transition-all ${i === activeTheme ? 'border-primary text-primary bg-primary/10' : 'border-white/10 text-muted-foreground hover:border-white/20'}`}
                        >
                            <span className="w-3 h-3 rounded-full" style={{ background: theme.primary }} />
                            {theme.name}
                        </button>
                    ))}
                </div>

                {/* Main Media Kit Preview */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Preview Card */}
                    <div className="lg:col-span-2">
                        <Card className="overflow-hidden border-white/10">
                            {/* Hero Section */}
                            <div className="relative h-40 bg-gradient-to-br from-primary/20 via-forest/20 to-transparent">
                                <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#D4FF00_1px,transparent_1px)] [background-size:24px_24px]" />
                                <div className="absolute -bottom-10 left-8">
                                    <div className="w-20 h-20 rounded-2xl border-4 border-background shadow-xl overflow-hidden">
                                        <img src={MEDIA_KIT.avatar} alt="" className="w-full h-full" />
                                    </div>
                                </div>
                                <div className="absolute top-4 right-4 flex gap-2">
                                    <span className="text-[9px] font-black uppercase tracking-widest bg-primary text-secondary px-3 py-1.5 rounded-full">
                                        <Zap size={8} className="inline mr-1" fill="currentColor" /> DEGO Verified
                                    </span>
                                </div>
                            </div>
                            <div className="bg-charcoal p-8 pt-14">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <h2 className="text-2xl font-black italic uppercase">{MEDIA_KIT.name}</h2>
                                        <p className="text-primary text-sm font-bold italic">{MEDIA_KIT.handle} · {MEDIA_KIT.niche}</p>
                                        <p className="text-muted-foreground text-sm mt-2 italic max-w-md leading-relaxed">{MEDIA_KIT.bio}</p>
                                    </div>
                                </div>

                                {/* Stats Row */}
                                <div className="grid grid-cols-4 gap-4 mt-6 pt-6 border-t border-white/5">
                                    {MEDIA_KIT.stats.map(({ label, value, icon: Icon, color }) => (
                                        <div key={label} className="text-center">
                                            <Icon size={16} className={`${color} mx-auto mb-1`} />
                                            <div className="text-xl font-black italic">{value}</div>
                                            <div className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">{label}</div>
                                        </div>
                                    ))}
                                </div>

                                {/* Platforms */}
                                <div className="mt-6 space-y-3">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Platforms</p>
                                    <div className="grid grid-cols-3 gap-3">
                                        {MEDIA_KIT.platforms.map(p => (
                                            <div key={p.name} className="bg-white/5 border border-white/5 rounded-xl p-4 text-center space-y-1">
                                                <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">{p.name}</p>
                                                <p className="text-lg font-black italic">{p.followers}</p>
                                                <p className="text-[9px] text-primary font-bold italic">{p.growth}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Past Brands */}
                                <div className="mt-6 pt-6 border-t border-white/5">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-3">Past Collaborations</p>
                                    <div className="flex gap-3 flex-wrap">
                                        {MEDIA_KIT.pastBrands.map(brand => (
                                            <span key={brand} className="text-xs font-black italic uppercase tracking-widest border border-white/10 bg-white/5 px-3 py-2 rounded-xl">
                                                {brand}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </div>

                    {/* Rate Card + Settings */}
                    <div className="space-y-6">
                        <Card className="bg-charcoal border-white/5 p-6">
                            <h3 className="font-black italic uppercase text-sm flex items-center gap-2 mb-5">
                                <BarChart3 size={16} className="text-primary" /> Rate Card
                            </h3>
                            <div className="space-y-3">
                                {MEDIA_KIT.rates.map(r => (
                                    <div key={r.type} className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
                                        <span className="text-xs text-muted-foreground italic font-medium">{r.type}</span>
                                        <span className="text-xs font-black text-primary italic">{r.price}</span>
                                    </div>
                                ))}
                            </div>
                        </Card>

                        <Card className="bg-charcoal border-white/5 p-6 space-y-4">
                            <h3 className="font-black italic uppercase text-sm flex items-center gap-2">
                                <Share2 size={16} className="text-primary" /> Share Options
                            </h3>
                            <div className="space-y-3">
                                <Button variant="outline" className="w-full h-11 italic font-black uppercase text-xs border-white/10 gap-2" onClick={handleCopyLink}>
                                    <Link2 size={14} /> Public Link
                                </Button>
                                <Button variant="outline" className="w-full h-11 italic font-black uppercase text-xs border-white/10 gap-2">
                                    <Instagram size={14} /> Instagram Bio
                                </Button>
                                <Button variant="outline" className="w-full h-11 italic font-black uppercase text-xs border-white/10 gap-2">
                                    <Globe size={14} /> Embed on Website
                                </Button>
                            </div>
                        </Card>

                        <Card className="bg-primary/5 border-primary/20 p-5 space-y-3">
                            <div className="flex items-center gap-2 text-primary">
                                <Zap size={14} fill="currentColor" />
                                <span className="text-[10px] font-black uppercase tracking-widest italic">AI Tip</span>
                            </div>
                            <p className="text-xs text-white/70 italic leading-relaxed">
                                Creators with media kits receive <span className="text-primary font-bold">3.2× more inbound</span> deal requests.
                            </p>
                        </Card>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
