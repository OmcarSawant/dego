"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Mail, ArrowLeft, CheckCircle2, Zap } from 'lucide-react';
import api from '@/lib/api';

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            await api.post('/auth/forgot-password', { email });
            setSubmitted(true);
        } catch (err: any) {
            // Don't reveal if email exists for security, just show success
            setSubmitted(true);
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
            {/* Background Decor */}
            <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
                <div className="absolute top-[10%] left-[5%] w-96 h-96 bg-primary rounded-full blur-[120px]" />
                <div className="absolute bottom-[10%] right-[5%] w-96 h-96 bg-forest rounded-full blur-[120px]" />
            </div>

            <div className="w-full max-w-md relative z-10 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
                <div className="text-center space-y-2">
                    <Link href="/" className="inline-block group">
                        <span className="text-3xl font-black italic tracking-tighter uppercase">
                            DE<span className="text-primary italic group-hover:underline underline-offset-4">GO</span>
                        </span>
                    </Link>
                    <h1 className="text-3xl font-black italic uppercase tracking-tight mt-6">
                        Lost your <span className="text-primary underline">Access?</span>
                    </h1>
                    <p className="text-muted-foreground text-sm font-medium italic">
                        Enter your email and we'll send a recovery pulse.
                    </p>
                </div>

                {!submitted ? (
                    <Card className="bg-charcoal/50 border-white/5 p-8 shadow-2xl backdrop-blur-xl">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Email Address</label>
                                <div className="relative">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                                    <input
                                        type="email"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="Enter your registered email"
                                        className="w-full bg-background border border-white/10 rounded-xl py-4 pl-10 pr-4 text-sm outline-none focus:border-primary/50 transition-all italic placeholder:italic"
                                    />
                                </div>
                            </div>

                            <Button
                                type="submit"
                                className="w-full h-14 italic font-black uppercase tracking-widest gap-2 shadow-xl shadow-primary/20"
                                disabled={loading}
                            >
                                {loading ? "Sending..." : "Send Recovery Link"}
                            </Button>

                            <Link
                                href="/auth/login"
                                className="flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-white transition-colors mt-4"
                            >
                                <ArrowLeft size={12} /> Back to Secure Login
                            </Link>
                        </form>
                    </Card>
                ) : (
                    <Card className="bg-charcoal/30 border-primary/20 p-8 shadow-2xl backdrop-blur-xl text-center space-y-6">
                        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                            <CheckCircle2 size={32} className="text-primary" />
                        </div>
                        <div className="space-y-2">
                            <h3 className="font-black italic text-xl uppercase">Pulse Sent!</h3>
                            <p className="text-sm text-muted-foreground italic leading-relaxed">
                                We've sent a recovery link to <span className="text-white font-bold">{email}</span>. Please check your inbox and spam folder.
                            </p>
                        </div>
                        <Link href="/auth/login">
                            <Button variant="outline" className="w-full h-12 italic font-black uppercase text-xs border-white/10 mt-4">
                                Return to Login
                            </Button>
                        </Link>
                    </Card>
                )}

                <div className="flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-50">
                    <Zap size={10} fill="currentColor" /> DEGO Auth Security Protocol v2.1
                </div>
            </div>
        </main>
    );
}
