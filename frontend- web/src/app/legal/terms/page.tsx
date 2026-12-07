"use client";

import React from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card } from '@/components/ui/Card';

export default function TermsPage() {
    return (
        <main className="min-h-screen bg-background p-8 md:p-24 animate-in fade-in duration-700">
            <div className="max-w-4xl mx-auto space-y-12">
                <div className="space-y-4">
                    <h1 className="text-5xl font-black italic uppercase tracking-tight">
                        Terms of <span className="text-primary underline">Service</span>
                    </h1>
                    <p className="text-muted-foreground font-medium italic">Last updated: February 20, 2026</p>
                </div>

                <Card className="bg-charcoal/50 border-white/5 p-12 prose prose-invert prose-primary max-w-none">
                    <div className="space-y-8">
                        <section className="space-y-3">
                            <h2 className="text-xl font-black italic uppercase text-primary">01. Agreement</h2>
                            <p className="text-muted-foreground italic leading-relaxed">
                                By accessing the DEGO Platform, you agree to comply with these terms. DEGO provides a consensus-driven marketplace for creators and brands to coordinate content campaigns and secure financial transactions.
                            </p>
                        </section>

                        <section className="space-y-3">
                            <h2 className="text-xl font-black italic uppercase text-primary">02. User Conduct</h2>
                            <p className="text-muted-foreground italic leading-relaxed">
                                Users must provide accurate identity consensus documents (KYC). Fraudulent activity, content manipulation, or harassment will result in immediate vault suspension and platform ban.
                            </p>
                        </section>

                        <section className="space-y-3">
                            <h2 className="text-xl font-black italic uppercase text-primary">03. Financial Terms</h2>
                            <p className="text-muted-foreground italic leading-relaxed">
                                Payments are managed through our production escrow system. Funds are released based on verifiable milestone completion recorded on our consensus ledger.
                            </p>
                        </section>

                        <section className="space-y-3">
                            <h2 className="text-xl font-black italic uppercase text-primary">04. Intellectual Property</h2>
                            <p className="text-muted-foreground italic leading-relaxed">
                                Ownership of content deliverables is defined in individual deal contracts. Standard terms grant brand usage licenses upon payment release.
                            </p>
                        </section>
                    </div>
                </Card>
            </div>
        </main>
    );
}
