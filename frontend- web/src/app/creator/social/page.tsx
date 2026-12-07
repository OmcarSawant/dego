"use client";

import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
    Link2, RefreshCw, CheckCircle2, XCircle, Clock,
    Zap, Users, Eye, Heart, AlertTriangle, ShieldCheck
} from 'lucide-react';
import { useToast } from '@/components/ui/Toast';
import { clsx } from 'clsx';
import { socialService } from '@/lib/services/socialService';

type ConnStatus = 'connected' | 'disconnected' | 'syncing' | 'error';

interface SocialPlatform {
    id: string;
    name: string;
    emoji: string;
    status: ConnStatus;
    followers: string;
    lastSync: string;
    reach: string;
    engRate: string;
    color: string;
}

const DEFAULT_PLATFORMS: SocialPlatform[] = [
    { id: 'instagram', name: 'Instagram', emoji: '📸', status: 'disconnected', followers: '—', lastSync: 'Never', reach: '—', engRate: '—', color: 'from-pink-500 to-purple-600' },
    { id: 'tiktok', name: 'TikTok', emoji: '🎵', status: 'disconnected', followers: '—', lastSync: 'Never', reach: '—', engRate: '—', color: 'from-gray-900 to-red-500' },
    { id: 'youtube', name: 'YouTube', emoji: '▶', status: 'disconnected', followers: '—', lastSync: 'Never', reach: '—', engRate: '—', color: 'from-red-600 to-red-800' },
    { id: 'twitter', name: 'X (Twitter)', emoji: 'X', status: 'disconnected', followers: '—', lastSync: 'Never', reach: '—', engRate: '—', color: 'from-gray-700 to-gray-900' },
];

const STATUS_CONFIG: Record<ConnStatus, { label: string; color: string; icon: React.ElementType }> = {
    connected: { label: 'Connected', color: 'text-primary', icon: CheckCircle2 },
    disconnected: { label: 'Not Connected', color: 'text-muted-foreground', icon: XCircle },
    syncing: { label: 'Syncing…', color: 'text-blue-400', icon: RefreshCw },
    error: { label: 'Auth Error', color: 'text-red-400', icon: AlertTriangle },
};

export default function SocialConnectorsPage() {
    const { showToast } = useToast();
    const [platforms, setPlatforms] = useState<SocialPlatform[]>(DEFAULT_PLATFORMS);

    React.useEffect(() => {
        const loadConnections = async () => {
            try {
                const connections = await socialService.getConnections();
                if (Array.isArray(connections) && connections.length > 0) {
                    setPlatforms(prev => prev.map(p => {
                        const match = connections.find((c: any) =>
                            c.platform?.toLowerCase() === p.id || c.platform?.toLowerCase() === p.name.toLowerCase()
                        );
                        if (!match) return p;
                        return {
                            ...p,
                            status: 'connected',
                            followers: match.followers_count ? `${Number(match.followers_count).toLocaleString()}` : p.followers,
                            lastSync: match.last_synced_at ? new Date(match.last_synced_at).toLocaleDateString() : 'Synced',
                            engRate: match.engagement_rate ? `${match.engagement_rate}%` : p.engRate,
                        };
                    }));
                }
            } catch (error) {
                console.error('Failed to load social connections:', error);
            }
        };
        loadConnections();
    }, []);

    const handleConnect = async (id: string) => {
        setPlatforms(prev => prev.map(p => p.id === id ? { ...p, status: 'syncing' } : p));
        try {
            const url = await socialService.getConnectUrl(id);
            if (url) {
                window.location.href = url;
                return;
            }
            showToast('OAuth URL not configured on server', 'info');
            setPlatforms(prev => prev.map(p => p.id === id ? { ...p, status: 'disconnected' } : p));
        } catch (err: any) {
            showToast(err?.response?.data?.message || 'Social OAuth requires provider credentials in backend .env', 'error');
            setPlatforms(prev => prev.map(p => p.id === id ? { ...p, status: 'error' } : p));
        }
    };

    const handleSync = async (id: string) => {
        setPlatforms(prev => prev.map(p => p.id === id ? { ...p, status: 'syncing', lastSync: 'Syncing…' } : p));
        try {
            const data = await socialService.syncAccount(id);
            setPlatforms(prev => prev.map(p => p.id === id ? {
                ...p,
                status: 'connected',
                lastSync: 'Just now',
                followers: data?.followers_count ? Number(data.followers_count).toLocaleString() : p.followers,
                engRate: data?.engagement_rate ? `${data.engagement_rate}%` : p.engRate,
            } : p));
            showToast('Data refreshed!', 'success');
        } catch (err: any) {
            setPlatforms(prev => prev.map(p => p.id === id ? { ...p, status: 'error', lastSync: 'Sync failed' } : p));
            showToast(err?.response?.data?.message || 'Failed to sync platform', 'error');
        }
    };

    const connectedCount = platforms.filter(p => p.status === 'connected').length;

    return (
        <DashboardLayout role="creator">
            <div className="space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <h1 className="text-4xl font-black italic uppercase tracking-tight">
                            Social <span className="text-primary underline">Connectors</span>
                        </h1>
                        <p className="text-muted-foreground mt-2 font-medium italic">Sync live data from all your social platforms in one place.</p>
                    </div>
                    <div className="flex items-center gap-3 bg-primary/10 border border-primary/20 rounded-2xl px-5 py-3">
                        <ShieldCheck size={18} className="text-primary" />
                        <span className="text-sm font-black italic uppercase text-primary">{connectedCount}/{platforms.length} Connected</span>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {platforms.map(platform => {
                        const conf = STATUS_CONFIG[platform.status];
                        const StatusIcon = conf.icon;
                        const isConnected = platform.status === 'connected';
                        const isSyncing = platform.status === 'syncing';
                        return (
                            <Card key={platform.id} className={clsx('overflow-hidden border transition-all', isConnected ? 'border-white/10' : 'border-white/5 opacity-80')}>
                                <div className={clsx('h-2 bg-gradient-to-r', platform.color)} />
                                <div className="p-6 space-y-5">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className={clsx('w-12 h-12 rounded-2xl flex items-center justify-center text-xl font-black bg-gradient-to-br text-white', platform.color)}>
                                                {platform.emoji}
                                            </div>
                                            <div>
                                                <h3 className="font-black italic text-lg uppercase">{platform.name}</h3>
                                                <div className={clsx('flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest', conf.color)}>
                                                    <StatusIcon size={10} className={isSyncing ? 'animate-spin' : ''} />
                                                    {conf.label}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            {isConnected && (
                                                <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary" onClick={() => handleSync(platform.id)}>
                                                    <RefreshCw size={16} />
                                                </Button>
                                            )}
                                            {(!isConnected && !isSyncing) && (
                                                <Button
                                                    size="sm"
                                                    variant={platform.status === 'error' ? 'outline' : 'primary'}
                                                    className={clsx('h-9 px-4 italic font-black uppercase text-xs gap-2', platform.status === 'error' ? 'border-red-500/30 text-red-400 hover:bg-red-500/10' : '')}
                                                    onClick={() => handleConnect(platform.id)}
                                                >
                                                    <Link2 size={14} /> {platform.status === 'error' ? 'Reconnect' : 'Connect'}
                                                </Button>
                                            )}
                                            {isSyncing && (
                                                <div className="flex items-center gap-2 text-blue-400 text-xs font-bold italic">
                                                    <RefreshCw size={14} className="animate-spin" /> Syncing
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {isConnected && (
                                        <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/5">
                                            {[
                                                { label: 'Followers', value: platform.followers, icon: Users },
                                                { label: 'Monthly Reach', value: platform.reach, icon: Eye },
                                                { label: 'Eng. Rate', value: platform.engRate, icon: Heart },
                                            ].map(({ label, value, icon: StatIcon }) => (
                                                <div key={label} className="text-center">
                                                    <StatIcon size={14} className="text-primary mx-auto mb-1" />
                                                    <div className="text-base font-black italic">{value}</div>
                                                    <div className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">{label}</div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                    <div className="flex items-center gap-1.5 text-[9px] text-muted-foreground font-bold">
                                        <Clock size={9} /> Last synced: {platform.lastSync}
                                    </div>
                                </div>
                            </Card>
                        );
                    })}
                </div>

                <Card className="bg-primary/5 border-primary/20 p-6 flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center shrink-0">
                        <Zap size={18} className="text-primary" fill="currentColor" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-primary italic mb-1">DEGO AI Insight</p>
                        <p className="text-sm text-white/70 italic leading-relaxed">
                            Your TikTok engagement rate of <span className="text-primary font-bold">12.4%</span> is 3× the platform average. Brands in the Fitness niche are actively seeking creators in this range — update your media kit to capitalize.
                        </p>
                    </div>
                </Card>
            </div>
        </DashboardLayout>
    );
}
