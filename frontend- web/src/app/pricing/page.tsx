"use client";

import React from 'react';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/Card';
import { Check, Zap, Shield, Rocket, ArrowRight, Star } from 'lucide-react';
import Link from 'next/link';

export default function PricingPage() {
    const tiers = [
        {
            name: "Free",
            price: "$0",
            description: "For individual creators starting their journey.",
            features: ["Verified Profile", "Messaging (Limited)", "Escrow Protection", "Basic Analytics"],
            button: "Get Started",
            highlight: false
        },
        {
            name: "Creator Pro",
            price: "$29",
            description: "For elite creators ready to scale their brand.",
            features: ["Gold Verification Badge", "Priority Search Placement", "Smart Tax Analytics", "unlimited Messaging", "Proof of Income Tool"],
            button: "Go Pro",
            highlight: true
        },
        {
            name: "Brand Enterprise",
            price: "$499",
            description: "For global brands managing massive campaigns.",
            features: ["AI ROI Predictor", "Budget Burn Tracking", "Multi-Seat Access", "Legal Concierge", "API Access"],
            button: "Contact Sales",
            highlight: false
        }
    ];

    return (
        <div className="min-h-screen bg-background text-foreground pb-20">
            {/* Navigation */}
            <nav className="h-20 border-b border-white/5 bg-background/50 backdrop-blur-xl sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2">
                        <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
                            <span className="text-primary-foreground font-black italic text-xl">D</span>
                        </div>
                        <span className="text-2xl font-bold tracking-tight">DEGO</span>
                    </Link>
                    <div className="flex items-center gap-8">
                        <Link href="/search" className="text-sm font-medium hover:text-primary transition-colors">Search</Link>
                        <Link href="/auth/login" className="text-sm font-medium hover:text-primary transition-colors">Login</Link>
                        <Button size="sm">Launch App</Button>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto px-6 pt-24 space-y-24">
                <div className="text-center space-y-6 max-w-3xl mx-auto">
                    <h1 className="text-6xl md:text-8xl font-black italic tracking-tighter uppercase leading-none">
                        Scale Your <span className="text-primary underline">Influence</span>
                    </h1>
                    <p className="text-xl text-muted-foreground font-medium leading-relaxed italic">
                        Transparent pricing for the world's most elite creators and brands. No hidden fees. Just results.
                    </p>
                </div>

                {/* Pricing Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {tiers.map((tier) => (
                        <Card
                            key={tier.name}
                            className={clsx(
                                "relative flex flex-col p-8 border-2 transition-all duration-500 hover:scale-[1.02]",
                                tier.highlight
                                    ? "bg-primary text-secondary border-primary shadow-[0_45px_100px_rgba(212,255,0,0.1)]"
                                    : "bg-charcoal/50 border-forest/10"
                            )}
                        >
                            {tier.highlight && (
                                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-secondary text-primary px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-xl">
                                    Most Popular
                                </div>
                            )}

                            <div className="space-y-4 mb-10">
                                <h3 className="text-2xl font-black italic uppercase">{tier.name}</h3>
                                <div className="flex items-baseline gap-1">
                                    <span className="text-5xl font-black tabular-nums">{tier.price}</span>
                                    <span className="text-xs font-bold uppercase opacity-60">/month</span>
                                </div>
                                <p className={clsx("text-sm font-medium", tier.highlight ? "text-secondary/80" : "text-muted-foreground")}>
                                    {tier.description}
                                </p>
                            </div>

                            <div className="flex-1 space-y-4 mb-10">
                                {tier.features.map(feat => (
                                    <div key={feat} className="flex items-start gap-3 text-sm font-bold">
                                        <Check size={18} className={tier.highlight ? "text-secondary" : "text-primary"} />
                                        <span>{feat}</span>
                                    </div>
                                ))}
                            </div>

                            <Button
                                className={clsx(
                                    "w-full h-14 font-black uppercase italic tracking-widest text-sm",
                                    tier.highlight ? "bg-secondary text-white hover:bg-black" : ""
                                )}
                            >
                                {tier.button}
                            </Button>
                        </Card>
                    ))}
                </div>

                {/* Enterprise Banner */}
                <Card className="bg-charcoal/50 border-forest/10 p-12 flex flex-col md:flex-row items-center gap-12 group">
                    <div className="w-24 h-24 bg-primary/10 rounded-3xl flex items-center justify-center text-primary shrink-0 group-hover:scale-110 transition-transform">
                        <Rocket size={48} />
                    </div>
                    <div className="flex-1 space-y-4 text-center md:text-left">
                        <h2 className="text-4xl font-black italic uppercase italic">Custom Solutions</h2>
                        <p className="text-muted-foreground text-lg italic">
                            Need custom integrations, dedicated account management, or white-labeled dashboards? Our elite team is ready to build your enterprise ecosystem.
                        </p>
                    </div>
                    <Button variant="outline" className="h-16 px-10 border-primary text-primary hover:bg-primary hover:text-secondary font-black uppercase italic tracking-widest">
                        Talk to Experts
                    </Button>
                </Card>
            </main>
        </div>
    );
}

const clsx = (...inputs: any) => inputs.filter(Boolean).join(' ');
