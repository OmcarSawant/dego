"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Mail, CheckCircle2, XCircle, RefreshCw, Zap, ArrowRight, ShieldCheck } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { Suspense } from 'react';

type VerificationStatus = 'loading' | 'success' | 'error';

function VerifyEmailContent() {
    const [status, setStatus] = useState<VerificationStatus>('loading');

    const searchParams = useSearchParams();
    const token = searchParams.get('token');
    const verifyEmail = useAuthStore((state) => state.verifyEmail);

    useEffect(() => {
        if (!token) {
            setStatus('error');
            return;
        }

        const verify = async () => {
            try {
                await verifyEmail(token);
                setStatus('success');
            } catch (error) {
                setStatus('error');
            }
        };

        verify();
    }, [token, verifyEmail]);

    return (
        <main className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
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
                        Identity <span className="text-primary underline">Sync</span>
                    </h1>
                </div>

                <Card className="bg-charcoal/50 border-white/5 p-8 shadow-2xl backdrop-blur-xl text-center space-y-8">
                    {status === 'loading' && (
                        <div className="space-y-6">
                            <div className="relative w-20 h-20 mx-auto">
                                <div className="absolute inset-0 border-4 border-primary/20 rounded-full" />
                                <div className="absolute inset-0 border-4 border-primary rounded-full border-t-transparent animate-spin" />
                                <Zap className="absolute inset-0 m-auto text-primary" size={24} fill="currentColor" />
                            </div>
                            <div className="space-y-2">
                                <h3 className="font-black italic text-xl uppercase italic">Verifying Pulse...</h3>
                                <p className="text-sm text-muted-foreground italic font-medium leading-relaxed">
                                    Our AI consensus is establishing a secure link for your identity.
                                </p>
                            </div>
                        </div>
                    )}

                    {status === 'success' && (
                        <div className="space-y-6 animate-in zoom-in-95 duration-500">
                            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto shadow-[0_0_40px_rgba(212,255,0,0.1)]">
                                <CheckCircle2 size={40} className="text-primary" />
                            </div>
                            <div className="space-y-2">
                                <h3 className="font-black italic text-xl uppercase italic text-primary">Pulse Established!</h3>
                                <p className="text-sm text-muted-foreground italic font-medium leading-relaxed">
                                    Your email has been successfully verified. Your DEGO dashboard is now fully unlocked.
                                </p>
                            </div>
                            <Link href="/auth/login">
                                <Button className="w-full h-14 italic font-black uppercase tracking-widest gap-2 shadow-xl shadow-primary/20">
                                    Enter Dashboard <ArrowRight size={18} />
                                </Button>
                            </Link>
                        </div>
                    )}

                    {status === 'error' && (
                        <div className="space-y-6 animate-in zoom-in-95 duration-500">
                            <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto">
                                <XCircle size={40} className="text-red-500" />
                            </div>
                            <div className="space-y-2">
                                <h3 className="font-black italic text-xl uppercase italic text-red-500">Sync Failure</h3>
                                <p className="text-sm text-muted-foreground italic font-medium leading-relaxed">
                                    This verification link has expired or is invalid. Please request a new sync pulse.
                                </p>
                            </div>
                            <div className="flex flex-col gap-3">
                                <Button className="w-full h-12 italic font-black uppercase tracking-widest gap-2">
                                    <RefreshCw size={16} /> Resend Verification
                                </Button>
                                <Link href="/auth/login">
                                    <Button variant="ghost" className="w-full h-10 italic font-black uppercase text-[10px] text-muted-foreground">
                                        Back to Login
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    )}
                </Card>

                <div className="flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-50">
                    <ShieldCheck size={10} /> Secure Identity Consensus Layer 3.0
                </div>
            </div>
        </main>
    );
}

export default function VerifyEmailPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">Loading Verification...</div>}>
            <VerifyEmailContent />
        </Suspense>
    );
}
