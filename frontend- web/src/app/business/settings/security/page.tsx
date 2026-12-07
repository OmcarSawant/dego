"use client";

import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
    Lock, Key, ShieldCheck, Smartphone, History,
    XCircle, CheckCircle2, AlertTriangle, ChevronRight,
    Monitor, Globe, Tablet, MapPin
} from 'lucide-react';
import { useToast } from '@/components/ui/Toast';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import api from '@/lib/api';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

const SESSIONS = [
    { id: 1, device: 'MacBook Pro 14"', browser: 'Chrome', location: 'San Francisco, US', active: true, icon: Monitor },
    { id: 2, device: 'iPhone 15 Pro', browser: 'Safari', location: 'San Francisco, US', lastActive: '2 hours ago', icon: Smartphone },
    { id: 3, device: 'iPad Air', browser: 'App', location: 'New York, US', lastActive: '3 days ago', icon: Tablet },
];

export default function SecuritySettingsPage({ role = 'business' }: { role?: 'creator' | 'business' }) {
    const { showToast } = useToast();
    const [isTwoFactorEnabled, setIsTwoFactorEnabled] = useState(false);
    const [loading, setLoading] = useState(false);
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    React.useEffect(() => {
        api.get('/settings/security').then((res) => {
            if (res.data?.data?.has_2fa !== undefined) {
                setIsTwoFactorEnabled(Boolean(res.data.data.has_2fa));
            }
        }).catch(() => {});
    }, []);

    const handlePasswordChange = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!currentPassword || !newPassword) {
            showToast('Please fill in all password fields', 'error');
            return;
        }
        if (newPassword !== confirmPassword) {
            showToast('New passwords do not match', 'error');
            return;
        }
        setLoading(true);
        try {
            await api.patch('/settings/security', { currentPassword, newPassword });
            showToast('Password updated successfully!', 'success');
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
        } catch (err: any) {
            showToast(err?.response?.data?.message || 'Failed to update password', 'error');
        } finally {
            setLoading(false);
        }
    };

    const toggle2FA = async () => {
        const next = !isTwoFactorEnabled;
        try {
            await api.patch('/settings/security', { twoFactorEnabled: next });
            setIsTwoFactorEnabled(next);
            showToast(next ? '2FA activated!' : '2FA disabled', next ? 'success' : 'info');
        } catch (err: any) {
            showToast(err?.response?.data?.message || 'Failed to update 2FA setting', 'error');
        }
    };

    return (
        <DashboardLayout role={role}>
            <div className="space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div>
                    <h1 className="text-4xl font-black italic uppercase tracking-tight">
                        Security <span className="text-primary underline">Vault</span>
                    </h1>
                    <p className="text-muted-foreground mt-2 font-medium italic">Manage your credentials, sessions, and multi-factor authentication.</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Password & 2FA */}
                    <div className="lg:col-span-2 space-y-6">
                        <Card className="bg-charcoal/50 border-white/5 p-8 space-y-6">
                            <h3 className="text-xl font-black italic uppercase flex items-center gap-3">
                                <Key className="text-primary" size={20} /> Update Credentials
                            </h3>
                            <form onSubmit={handlePasswordChange} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2 md:col-span-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Current Password</label>
                                    <input
                                        type="password"
                                        value={currentPassword}
                                        onChange={(e) => setCurrentPassword(e.target.value)}
                                        placeholder="••••••••"
                                        className="w-full bg-background border border-white/10 rounded-xl py-4 px-4 text-sm outline-none focus:border-primary/50 transition-all italic"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">New Password</label>
                                    <input
                                        type="password"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        placeholder="••••••••"
                                        className="w-full bg-background border border-white/10 rounded-xl py-4 px-4 text-sm outline-none focus:border-primary/50 transition-all italic"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Confirm New Password</label>
                                    <input
                                        type="password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        placeholder="••••••••"
                                        className="w-full bg-background border border-white/10 rounded-xl py-4 px-4 text-sm outline-none focus:border-primary/50 transition-all italic"
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <Button disabled={loading} className="h-12 px-8 italic font-black uppercase tracking-widest shadow-xl shadow-primary/20">
                                        Update Password
                                    </Button>
                                </div>
                            </form>
                        </Card>

                        <Card className="bg-charcoal/50 border-white/5 p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
                            <div className="space-y-2">
                                <h3 className="text-xl font-black italic uppercase flex items-center gap-3">
                                    <Smartphone className="text-primary" size={20} /> Two-Factor Auth
                                </h3>
                                <p className="text-sm text-muted-foreground italic max-w-md">
                                    Add an extra layer of security to your vault via Authenticator App or SMS.
                                </p>
                            </div>
                            <Button
                                onClick={toggle2FA}
                                variant={isTwoFactorEnabled ? 'outline' : 'primary'}
                                className={cn(
                                    "h-12 px-8 italic font-black uppercase tracking-widest transition-all",
                                    isTwoFactorEnabled ? "border-primary text-primary" : "shadow-xl shadow-primary/20"
                                )}
                            >
                                {isTwoFactorEnabled ? 'Active' : 'Enable 2FA'}
                            </Button>
                        </Card>
                    </div>

                    {/* Active Sessions */}
                    <div className="space-y-6">
                        <Card className="bg-charcoal/50 border-white/5 p-6 h-full">
                            <h3 className="text-lg font-black italic uppercase flex items-center gap-3 mb-6">
                                <History className="text-primary" size={18} /> Active Sessions
                            </h3>
                            <div className="space-y-4">
                                {SESSIONS.map((session) => (
                                    <div key={session.id} className="p-4 bg-background border border-white/5 rounded-2xl space-y-3 group hover:border-white/10 transition-all">
                                        <div className="flex items-start justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-primary/10 rounded-xl text-primary shrink-0">
                                                    <session.icon size={18} />
                                                </div>
                                                <div>
                                                    <h4 className="font-black italic text-sm uppercase">{session.device}</h4>
                                                    <p className="text-[10px] text-muted-foreground font-medium italic">
                                                        {session.browser} · {session.active ? <span className="text-primary">Current Session</span> : session.lastActive}
                                                    </p>
                                                </div>
                                            </div>
                                            {!session.active && (
                                                <button className="text-muted-foreground hover:text-red-400 transition-colors">
                                                    <XCircle size={16} />
                                                </button>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-1.5 text-[9px] text-muted-foreground italic px-1 font-bold">
                                            <MapPin size={9} /> {session.location}
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <Button variant="outline" className="w-full mt-6 h-11 border-white/10 text-muted-foreground hover:text-red-400 hover:border-red-400/30 italic font-black uppercase text-[10px] tracking-widest transition-all">
                                Log Out of Everywhere
                            </Button>
                        </Card>
                    </div>
                </div>

                {/* Privacy Warning */}
                <Card className="bg-red-500/5 border-red-500/20 p-6 flex items-start gap-4">
                    <div className="p-2 bg-red-500/10 rounded-xl text-red-400 shrink-0">
                        <AlertTriangle size={20} />
                    </div>
                    <div>
                        <h4 className="font-black italic uppercase text-sm text-red-400 mb-1">Caution: Identity Protection</h4>
                        <p className="text-sm text-white/70 italic leading-relaxed">
                            Never share your vault credentials with anyone. DEGO team members will <span className="text-red-400 font-bold uppercase">never</span> ask for your password via chat or email.
                        </p>
                    </div>
                </Card>
            </div>
        </DashboardLayout>
    );
}
