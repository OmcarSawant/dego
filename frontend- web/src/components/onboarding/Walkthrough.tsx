"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
    Rocket,
    Search,
    MessageSquare,
    ShieldCheck,
    ArrowRight,
    X,
    ChevronRight,
    ChevronLeft
} from 'lucide-react';
import { clsx } from 'clsx';

export default function OnboardingWalkthrough() {
    const [isOpen, setIsOpen] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);

    useEffect(() => {
        const hasSeenOnboarding = localStorage.getItem('dego_onboarding_seen');
        if (!hasSeenOnboarding) {
            const timer = setTimeout(() => setIsOpen(true), 1500);
            return () => clearTimeout(timer);
        }
    }, []);

    const steps = [
        {
            title: "Welcome to DEGO",
            description: "The next generation of creator-brand orchestration. Let's get you up to speed with the core workflow.",
            icon: Rocket,
            color: "bg-primary",
            image: "https://api.dicebear.com/7.x/shapes/svg?seed=welcome"
        },
        {
            title: "Global Command",
            description: "Press Cmd+K anywhere to search campaigns, creators, or instantly jump to your active messages.",
            icon: Search,
            color: "bg-blue-400",
            image: "https://api.dicebear.com/7.x/shapes/svg?seed=search"
        },
        {
            title: "Encrypted Messaging",
            description: "Every deal has a dedicated, secure channel for contracts, feedback, and milestone approvals.",
            icon: MessageSquare,
            color: "bg-purple-400",
            image: "https://api.dicebear.com/7.x/shapes/svg?seed=chat"
        },
        {
            title: "Escrow Protection",
            description: "Funds are locked in DEGO Escrow and only released when deliverables are verified by both parties.",
            icon: ShieldCheck,
            color: "bg-green-400",
            image: "https://api.dicebear.com/7.x/shapes/svg?seed=security"
        }
    ];

    const handleComplete = () => {
        localStorage.setItem('dego_onboarding_seen', 'true');
        setIsOpen(false);
    };

    if (!isOpen) return null;

    const step = steps[currentStep];

    return (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-6">
            <div className="absolute inset-0 bg-background/80 backdrop-blur-xl" />

            <Card className="w-full max-w-lg bg-charcoal border-white/10 shadow-[0_40px_80px_rgba(0,0,0,0.6)] relative overflow-hidden animate-in zoom-in-95 duration-300">
                <button
                    onClick={handleComplete}
                    className="absolute top-4 right-4 p-2 text-muted-foreground hover:text-white transition-colors z-20"
                >
                    <X size={20} />
                </button>

                <CardContent className="p-0">
                    <div className={clsx("h-48 flex items-center justify-center relative overflow-hidden", step.color)}>
                        <div className="absolute inset-0 bg-black/20" />
                        <img src={step.image} className="w-32 h-32 opacity-80" alt="Step visual" />
                        <step.icon size={80} className="absolute -bottom-4 -right-4 text-white opacity-20 rotate-12" />
                    </div>

                    <div className="p-8 space-y-6">
                        <div className="space-y-3">
                            <div className="flex items-center gap-2">
                                <div className={clsx("w-2 h-2 rounded-full", step.color)} />
                                <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Step {currentStep + 1} of {steps.length}</span>
                            </div>
                            <h2 className="text-3xl font-black italic tracking-tight uppercase leading-none">{step.title}</h2>
                            <p className="text-muted-foreground leading-relaxed">{step.description}</p>
                        </div>

                        <div className="flex items-center justify-between pt-4">
                            <div className="flex gap-1.5">
                                {steps.map((_, i) => (
                                    <div
                                        key={i}
                                        className={clsx(
                                            "h-1 rounded-full transition-all duration-300",
                                            i === currentStep ? "w-8 bg-primary" : "w-2 bg-white/10"
                                        )}
                                    />
                                ))}
                            </div>

                            <div className="flex gap-3">
                                {currentStep > 0 && (
                                    <Button
                                        variant="ghost"
                                        onClick={() => setCurrentStep(prev => prev - 1)}
                                        className="text-muted-foreground hover:text-white"
                                    >
                                        <ChevronLeft size={20} />
                                    </Button>
                                )}

                                {currentStep < steps.length - 1 ? (
                                    <Button onClick={() => setCurrentStep(prev => prev + 1)} className="gap-2 px-6">
                                        Next <ChevronRight size={18} />
                                    </Button>
                                ) : (
                                    <Button onClick={handleComplete} className="gap-2 px-6 shadow-lg shadow-primary/20">
                                        Get Started <ArrowRight size={18} />
                                    </Button>
                                )}
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
