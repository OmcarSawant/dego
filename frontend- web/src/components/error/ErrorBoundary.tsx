"use client";

import React from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface Props {
    children: React.ReactNode;
}

interface State {
    hasError: boolean;
    error?: Error;
}

export default class ErrorBoundary extends React.Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError(error: Error) {
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
        console.error("Uncaught error:", error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center p-6 text-center">
                    <div className="max-w-md w-full space-y-8 animate-in zoom-in-95 duration-500">
                        <div className="w-24 h-24 bg-destructive/10 rounded-3xl flex items-center justify-center mx-auto border border-destructive/20 text-destructive shadow-[0_0_40px_rgba(255,68,68,0.1)]">
                            <AlertTriangle size={48} />
                        </div>

                        <div className="space-y-4">
                            <h1 className="text-4xl font-black italic tracking-tight uppercase text-white">System <span className="text-destructive">Gritch</span></h1>
                            <p className="text-muted-foreground text-sm leading-relaxed">
                                The platform encountered an unexpected logic break. We&apos;ve logged the incident and our core team is on it.
                            </p>
                        </div>

                        <div className="flex flex-col gap-3">
                            <Button
                                onClick={() => window.location.reload()}
                                className="h-14 bg-destructive hover:bg-destructive/80 text-white font-black uppercase italic tracking-widest gap-2"
                            >
                                <RefreshCw size={20} /> Reboot Environment
                            </Button>
                            <Button
                                variant="outline"
                                onClick={() => window.location.href = '/'}
                                className="h-14 border-white/10 text-muted-foreground hover:text-white font-bold uppercase tracking-widest gap-2"
                            >
                                <Home size={20} /> Back to Sanctuary
                            </Button>
                        </div>

                        <div className="pt-8 border-t border-white/5">
                            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-50">Error ID: {Math.random().toString(36).substring(7).toUpperCase()}</p>
                        </div>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}
