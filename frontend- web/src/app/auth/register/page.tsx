"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { CheckCircle2, User, Building2, ArrowRight, ArrowLeft } from 'lucide-react';
import { clsx } from 'clsx';

import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { Suspense, useEffect } from 'react';

function RegisterContent() {
    const [step, setStep] = useState(1);
    const [role, setRole] = useState<'creator' | 'business' | null>(null);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const router = useRouter();
    const searchParams = useSearchParams();
    const register = useAuthStore((state) => state.register);

    useEffect(() => {
        const roleParam = searchParams.get('role');
        if (roleParam === 'creator' || roleParam === 'business') {
            setRole(roleParam);
            setStep(2);
        }
    }, [searchParams]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email || !password || !role) {
            setError('Please fill in all fields');
            return;
        }

        setError(null);
        setIsLoading(true);

        try {
            await register(email, password, role, fullName);
            // Redirection logic
            if (role === 'creator') {
                router.push('/creator/onboarding');
            } else {
                router.push('/business');
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Registration failed. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const RoleCard = ({ type, title, description, icon: Icon }: any) => (
        // ... (RoleCard implementation remains the same)
        <div
            onClick={() => setRole(type)}
            className={clsx(
                "cursor-pointer p-6 rounded-xl border-2 transition-all duration-300 relative group overflow-hidden",
                role === type
                    ? "border-primary bg-primary/5 shadow-[0_0_30px_rgba(212,255,0,0.1)]"
                    : "border-border bg-charcoal/50 hover:border-primary/50"
            )}
        >
            {role === type && (
                <div className="absolute top-3 right-3 text-primary">
                    <CheckCircle2 size={24} fill="currentColor" className="text-[#121212]" />
                </div>
            )}
            <div className={clsx(
                "w-12 h-12 rounded-lg flex items-center justify-center mb-4 transition-colors",
                role === type ? "bg-primary text-secondary" : "bg-forest/20 text-primary"
            )}>
                <Icon size={24} />
            </div>
            <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">{title}</h3>
            <p className="text-sm text-muted-foreground">{description}</p>
        </div>
    );

    return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden">
            <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px]" />

            <div className="w-full max-w-2xl z-10 space-y-8">
                <div className="flex flex-col items-center text-center space-y-2">
                    <Link href="/auth/login" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-4">
                        <ArrowLeft size={16} /> Back to Login
                    </Link>
                    <h1 className="text-4xl font-extrabold tracking-tight text-white uppercase italic">Join <span className="text-primary italic">DEGO</span></h1>
                    <p className="text-muted-foreground max-w-sm">The premium ecosystem for creators and brands to collaborate and scale.</p>
                </div>

                {step === 1 ? (
                    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <RoleCard
                                type="creator"
                                title="Creator"
                                description="I am an influencer or content creator looking for sponsorship opportunities and brand deals."
                                icon={User}
                            />
                            <RoleCard
                                type="business"
                                title="Business"
                                description="I am a brand or agency looking to discover talented creators and manage marketing campaigns."
                                icon={Building2}
                            />
                        </div>

                        <Button
                            disabled={!role}
                            className="w-full h-14 text-lg"
                            onClick={() => setStep(2)}
                        >
                            Continue as {role ? role.charAt(0).toUpperCase() + role.slice(1) : '...'} <ArrowRight size={20} />
                        </Button>
                    </div>
                ) : (
                    <Card className="border-primary/20 bg-charcoal/50 backdrop-blur-xl animate-in zoom-in-95 duration-300">
                        <CardHeader>
                            <CardTitle className="text-2xl">Create your Account</CardTitle>
                            <CardDescription>Enter your details to get started as a {role}.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                {error && (
                                    <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                                        {error}
                                    </div>
                                )}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Full Name</label>
                                        <input
                                            required
                                            value={fullName}
                                            onChange={(e) => setFullName(e.target.value)}
                                            className="w-full bg-background/50 border border-border rounded-lg py-3 px-4 outline-none focus:border-primary transition-all text-white"
                                            placeholder="John Doe"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Email</label>
                                        <input
                                            required
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="w-full bg-background/50 border border-border rounded-lg py-3 px-4 outline-none focus:border-primary transition-all text-white"
                                            placeholder="john@dego.com"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Password</label>
                                    <input
                                        required
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="w-full bg-background/50 border border-border rounded-lg py-3 px-4 outline-none focus:border-primary transition-all text-white"
                                        placeholder="••••••••"
                                    />
                                </div>
                                <Button
                                    type="submit"
                                    disabled={isLoading}
                                    className="w-full h-12 mt-4"
                                >
                                    {isLoading ? 'Creating Account...' : 'Complete Registration'}
                                </Button>
                                <button type="button" onClick={() => setStep(1)} className="w-full text-center text-xs text-muted-foreground hover:text-primary transition-colors py-2">
                                    Change account type
                                </button>
                            </form>
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
}

export default function RegisterPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-background flex flex-col items-center justify-center">Loading...</div>}>
            <RegisterContent />
        </Suspense>
    );
}
