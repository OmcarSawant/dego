"use client";

import React from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ShieldAlert, ArrowLeft, TerminalSquare } from 'lucide-react';
import Link from 'next/link';

export default function AdminFallbackPage() {
    return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-red-500/5 rounded-full blur-[120px] pointer-events-none" />

            <div className="w-full max-w-lg relative z-10 animate-in fade-in zoom-in-95 duration-700">
                <Card className="bg-charcoal/80 border-red-500/20 shadow-2xl backdrop-blur-xl p-12 text-center space-y-8 overflow-hidden relative">
                    <div className="absolute top-0 right-0 p-8 opacity-5">
                        <TerminalSquare size={200} className="text-red-500" />
                    </div>

                    <div className="relative">
                        <div className="w-24 h-24 bg-red-500/10 rounded-3xl mx-auto flex items-center justify-center text-red-500 border border-red-500/20 mb-6 shadow-[0_0_40px_rgba(239,68,68,0.2)]">
                            <ShieldAlert size={40} />
                        </div>

                        <h1 className="text-4xl font-black italic uppercase tracking-tighter text-red-500 mb-4">
                            Access Denied
                        </h1>

                        <p className="text-muted-foreground font-medium italic leading-relaxed">
                            The administrative terminal is locked. You do not have the required "SYS_ADMIN" clearance to access the superuser dashboard.
                        </p>
                    </div>

                    <div className="pt-4 border-t border-white/5 flex flex-col gap-3 relative z-10">
                        <Link href="/auth/login">
                            <Button className="w-full h-14 bg-red-500 text-white hover:bg-red-600 font-black uppercase tracking-widest italic shadow-xl shadow-red-500/20">
                                Re-Authenticate
                            </Button>
                        </Link>
                        <Link href="/">
                            <Button variant="ghost" className="w-full h-12 text-muted-foreground hover:text-white uppercase tracking-widest font-bold text-xs gap-2">
                                <ArrowLeft size={14} /> Return to Home
                            </Button>
                        </Link>
                    </div>
                </Card>

                <div className="text-center mt-8 text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground opacity-50">
                    DEGO Command Center v3.0 // End of Line
                </div>
            </div>
        </div>
    );
}
