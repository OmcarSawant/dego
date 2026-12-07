"use client";

import React from 'react';
import { Card } from '@/components/ui/Card';

export default function PrivacyPage() {
    return (
        <main className="min-h-screen bg-background p-8 md:p-24 animate-in fade-in duration-700">
            <div className="max-w-4xl mx-auto space-y-12">
                <div className="space-y-4">
                    <h1 className="text-5xl font-black italic uppercase tracking-tight">
                        Privacy <span className="text-primary underline">Vault</span>
                    </h1>
                    <p className="text-muted-foreground font-medium italic">How we protect your identity consensus data.</p>
                </div>

                <Card className="bg-charcoal/50 border-white/5 p-12 prose prose-invert prose-primary max-w-none">
                    <div className="space-y-8">
                        <section className="space-y-3">
                            <h2 className="text-xl font-black italic uppercase text-primary">01. Data Collection</h2>
                            <p className="text-muted-foreground italic leading-relaxed">
                                We collect data necessary for identity verification (Passport/ID), social media performance tracking, and transaction processing. Your documents are encrypted via bank-level AES-256.
                            </p>
                        </section>

                        <section className="space-y-3">
                            <h2 className="text-xl font-black italic uppercase text-primary">02. Data Usage</h2>
                            <p className="text-muted-foreground italic leading-relaxed">
                                Your information is used only to facilitate deals, verify deliverables, and mitigate fraud. We never sell your personal data to third parties.
                            </p>
                        </section>

                        <section className="space-y-3">
                            <h2 className="text-xl font-black italic uppercase text-primary">03. Security</h2>
                            <p className="text-muted-foreground italic leading-relaxed">
                                All data pulses are transmitted via secure SSL/TLS. Passwords and identity documents are salted and hashed or encrypted in isolated vaults.
                            </p>
                        </section>
                    </div>
                </Card>
            </div>
        </main>
    );
}
