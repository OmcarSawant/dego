"use client";

import React from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
    TrendingUp,
    Zap,
    Flame,
    ArrowUpRight,
    BarChart3,
    Globe,
    PlayCircle,
    Instagram,
    Twitter,
    Music2
} from 'lucide-react';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    BarChart,
    Bar
} from 'recharts';

const trendData = [
    { name: 'Mon', organic: 4000, viral: 2400 },
    { name: 'Tue', organic: 3000, viral: 1398 },
    { name: 'Wed', organic: 2000, viral: 9800 },
    { name: 'Thu', organic: 2780, viral: 3908 },
    { name: 'Fri', organic: 1890, viral: 4800 },
    { name: 'Sat', organic: 2390, viral: 3800 },
    { name: 'Sun', organic: 3490, viral: 4300 },
];

export default function ViralRadarPage() {
    const [isMounted, setIsMounted] = React.useState(false);

    React.useEffect(() => {
        setIsMounted(true);
    }, []);

    return (
        <DashboardLayout role="creator">
            <div className="space-y-8 pb-12">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-1">
                        <h1 className="text-4xl font-black italic tracking-tight uppercase flex items-center gap-3">
                            Viral <span className="text-primary italic underline underline-offset-8">Radar</span>
                            <div className="px-3 py-1 bg-red-500/10 text-red-500 text-[10px] font-black uppercase tracking-widest rounded-full border border-red-500/20 flex items-center gap-2">
                                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" /> Live Pulse
                            </div>
                        </h1>
                        <p className="text-muted-foreground font-medium italic">Predicting the next wave of creator culture.</p>
                    </div>
                    <div className="flex items-center gap-4 bg-charcoal p-2 rounded-2xl border border-white/5">
                        <Button variant="ghost" size="sm" className="h-10 italic font-black uppercase text-[10px] text-primary">Global</Button>
                        <Button variant="ghost" size="sm" className="h-10 italic font-black uppercase text-[10px]">Lifestyle</Button>
                        <Button variant="ghost" size="sm" className="h-10 italic font-black uppercase text-[10px]">Tech</Button>
                        <Button variant="ghost" size="sm" className="h-10 italic font-black uppercase text-[10px]">Gaming</Button>
                    </div>
                </div>

                {/* Hero Trends */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <Card className="lg:col-span-2 bg-charcoal/50 border-forest/10 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                            <TrendingUp size={200} />
                        </div>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-3">
                                <Globe className="text-primary" /> Cross-Platform Engagement Wave
                            </CardTitle>
                            <CardDescription>Organic vs Viral trend detection (Live 24h)</CardDescription>
                        </CardHeader>
                        <CardContent className="h-[350px]">
                            {isMounted ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={trendData}>
                                        <defs>
                                            <linearGradient id="colorViral" x1="0" y1="0" x2="0" y2="1">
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
                                        <Area type="monotone" dataKey="viral" stroke="#D4FF00" fillOpacity={1} fill="url(#colorViral)" strokeWidth={4} />
                                        <Area type="monotone" dataKey="organic" stroke="#384625" fillOpacity={0} strokeWidth={2} />
                                    </AreaChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="w-full h-full bg-white/5 animate-pulse rounded-xl" />
                            )}
                        </CardContent>
                    </Card>

                    <div className="space-y-6">
                        <Card className="bg-primary text-secondary border-none shadow-[0_30px_60px_rgba(212,255,0,0.15)] group overflow-hidden">
                            <CardHeader>
                                <div className="flex items-center justify-between mb-2">
                                    <Zap size={24} fill="currentColor" />
                                    <span className="text-[10px] font-black uppercase tracking-widest bg-secondary/10 px-2 py-1 rounded">Extreme Growth</span>
                                </div>
                                <CardTitle className="text-3xl font-black italic uppercase italic">Short-Form Video</CardTitle>
                                <CardDescription className="text-secondary/70 font-bold uppercase tracking-widest text-[10px]">Expected ROI: 12.4x</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="h-2 w-full bg-secondary/10 rounded-full overflow-hidden">
                                        <div className="h-full bg-secondary w-[85%] animate-pulse" />
                                    </div>
                                    <p className="text-xs font-black italic">Vertical cinematic storytelling is peaking. Target mid-tier creators now.</p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="bg-charcoal border-forest/10 p-6">
                            <h4 className="font-black italic uppercase text-sm mb-4 flex items-center gap-2">
                                <Flame className="text-orange-500" size={18} /> Rising Niches
                            </h4>
                            <div className="space-y-4">
                                {[
                                    { niche: 'Eco-Tech', growth: '+240%', icon: <Zap size={14} /> },
                                    { niche: 'Quiet Luxury', growth: '+180%', icon: <Flame size={14} /> },
                                    { niche: 'AI Workflow', growth: '+412%', icon: <TrendingUp size={14} /> }
                                ].map(n => (
                                    <div key={n.niche} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 hover:border-primary/30 transition-all cursor-default group">
                                        <div className="flex items-center gap-3">
                                            <div className="text-primary">{n.icon}</div>
                                            <span className="font-bold text-sm tracking-tight">{n.niche}</span>
                                        </div>
                                        <span className="text-primary font-black italic text-xs uppercase">{n.growth}</span>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    </div>
                </div>

                {/* Viral Creators Radar */}
                <div className="space-y-6">
                    <h2 className="text-2xl font-black italic tracking-tight uppercase flex items-center gap-3">
                        <PlayCircle className="text-primary" /> Exponential Growth Radar
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[
                            { name: 'Rudy G.', platform: 'TikTok', growth: '42k/day', icon: <Music2 size={16} />, color: 'text-pink-500' },
                            { name: 'TechSavant', platform: 'YouTube', growth: '12k/day', icon: <PlayCircle size={16} />, color: 'text-red-500' },
                            { name: 'Aria V.', platform: 'IG', growth: '8k/day', icon: <Instagram size={16} />, color: 'text-purple-500' },
                            { name: 'BuilderX', platform: 'X', growth: '24k/day', icon: <Twitter size={16} />, color: 'text-blue-500' }
                        ].map(c => (
                            <Card key={c.name} className="bg-charcoal/30 border-forest/10 hover:border-primary/50 transition-all group p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="w-12 h-12 rounded-2xl border border-white/10 overflow-hidden shadow-2xl group-hover:scale-110 transition-transform">
                                        <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${c.name}`} alt="" />
                                    </div>
                                    <div className={c.color}>{c.icon}</div>
                                </div>
                                <h4 className="font-black italic uppercase text-lg group-hover:text-primary transition-colors">{c.name}</h4>
                                <div className="flex items-center justify-between mt-4">
                                    <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{c.platform}</div>
                                    <div className="text-primary font-black italic text-xs flex items-center gap-1">
                                        <TrendingUp size={12} /> {c.growth}
                                    </div>
                                </div>
                                <Button variant="ghost" className="w-full mt-6 h-10 italic font-black uppercase text-[10px] gap-2 border border-white/5 opacity-0 group-hover:opacity-100 transition-opacity">
                                    Secure Partnership <ArrowUpRight size={14} />
                                </Button>
                            </Card>
                        ))}
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
