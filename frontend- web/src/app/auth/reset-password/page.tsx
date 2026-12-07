"use client";

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Lock, Eye, EyeOff, ShieldCheck, CheckCircle2, Zap } from 'lucide-react';
import api from '@/lib/api';

function ResetPasswordContent() {
    const searchParams = useSearchParams();
    const token = searchParams.get('token') || '';
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        if (password !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }
        if (!token) {
            setError('Missing reset token in URL');
            return;
        }
        setLoading(true);
        try {
            await api.post('/auth/reset-password', { token, newPassword: password });
            setSubmitted(true);
        } catch (err: any) {
            setError(err?.response?.data?.message || 'Failed to reset password');
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
                <div className="absolute top-[10%] left-[5%] w-96 h-96 bg-primary rounded-full blur-[120px]" />
                <div className="absolute bottom-[10%] right-[5%] w-96 h-96 bg-forest rounded-full blur-[120px]" />
            </div>

            <div className="w-full max-md relative z-10 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
                <div className="text-center space-y-2">
                    <Link href="/" className="inline-block group">
                        <span className="text-3xl font-black italic tracking-tighter uppercase">
                            DE<span className="text-primary italic group-hover:underline underline-offset-4">GO</span>
                        </span>
                    </Link>
                    <h1 className="text-3xl font-black italic uppercase tracking-tight mt-6">
                        Reset Your <span className="text-primary underline">Vault</span>
                    </h1>
                    <p className="text-muted-foreground text-sm font-medium italic">
                        Define your new high-security credentials.
                    </p>
                </div>

                {!submitted ? (
                    <Card className="bg-charcoal/50 border-white/5 p-8 shadow-2xl backdrop-blur-xl">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {error && (
                                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400">
                                    {error}
                                </div>
                            )}
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">New Password</label>
                                    <div className="relative">
                                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            required
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            placeholder="••••••••"
                                            className="w-full bg-background border border-white/10 rounded-xl py-4 pl-10 pr-12 text-sm outline-none focus:border-primary/50 transition-all italic"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white transition-colors"
                                        >
                                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                        </button>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Confirm Password</label>
                                    <div className="relative">
                                        <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            required
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            placeholder="••••••••"
                                            className="w-full bg-background border border-white/10 rounded-xl py-4 pl-10 pr-4 text-sm outline-none focus:border-primary/50 transition-all italic"
                                        />
                                    </div>
                                </div>
                            </div>

                            <Button
                                type="submit"
                                className="w-full h-14 italic font-black uppercase tracking-widest gap-2 shadow-xl shadow-primary/20"
                                disabled={loading || password !== confirmPassword || password.length < 8}
                            >
                                {loading ? "Updating..." : "Update Vault Credentials"}
                            </Button>
                        </form>
                    </Card>
                ) : (
                    <Card className="bg-charcoal/30 border-primary/20 p-8 shadow-2xl backdrop-blur-xl text-center space-y-6">
                        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                            <CheckCircle2 size={32} className="text-primary" />
                        </div>
                        <div className="space-y-2">
                            <h3 className="font-black italic text-xl uppercase">Vault Secured!</h3>
                            <p className="text-sm text-muted-foreground italic leading-relaxed">
                                Your password has been successfully updated. You can now log in with your new credentials.
                            </p>
                        </div>
                        <Link href="/auth/login">
                            <Button className="w-full h-12 italic font-black uppercase tracking-widest gap-2 shadow-xl shadow-primary/20">
                                Log In Now
                            </Button>
                        </Link>
                    </Card>
                )}

                <div className="flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-50">
                    <Zap size={10} fill="currentColor" /> DEGO Vault Encryption Mode Active
                </div>
            </div>
        </main>
    );
}

export default function ResetPasswordPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground">Loading...</div>}>
            <ResetPasswordContent />
        </Suspense>
    );
}
