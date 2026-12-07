"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/Card';
import { ArrowRight, Mail, Lock, Loader2 } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import { useAuthStore } from '@/store/authStore';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const login = useAuthStore((state) => state.login);
    const googleLogin = useAuthStore((state) => state.googleLogin);
    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        try {
            await login(email, password);
            const user = useAuthStore.getState().user;
            if (user?.role === 'business') {
                router.push('/business');
            } else {
                router.push('/creator');
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to login. Please check your credentials.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleSuccess = async (credentialResponse: any) => {
        setIsLoading(true);
        setError(null);
        try {
            await googleLogin(credentialResponse.credential!);
            const user = useAuthStore.getState().user;
            if (user?.role === 'business') {
                router.push('/business');
            } else {
                router.push('/creator');
            }
        } catch (err: any) {
            setError('Google login failed. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden">
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px]" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-forest/10 rounded-full blur-[120px]" />

            <div className="w-full max-w-md z-10 space-y-8">
                <div className="flex flex-col items-center text-center space-y-2">
                    <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center shadow-[0_0_30px_rgba(212,255,0,0.3)] mb-4">
                        <span className="text-primary-foreground font-black italic text-xl">D</span>
                    </div>
                    <h1 className="text-4xl font-bold tracking-tight text-white">Welcome Back</h1>
                    <p className="text-muted-foreground">Login to manage your deals and campaigns</p>
                </div>

                <Card className="border-forest/20 bg-charcoal/50 backdrop-blur-xl">
                    <CardHeader className="space-y-1">
                        <CardTitle className="text-2xl">Login</CardTitle>
                        <CardDescription>Enter your credentials or use social login</CardDescription>
                    </CardHeader>
                    <form onSubmit={handleLogin}>
                        <CardContent className="space-y-4">
                            {error && (
                                <div className="bg-destructive/10 border border-destructive/20 text-destructive text-sm p-3 rounded-lg">
                                    {error}
                                </div>
                            )}

                            <div className="flex flex-col items-center space-y-4 mb-6 pt-2">
                                <GoogleLogin
                                    onSuccess={handleGoogleSuccess}
                                    onError={() => setError('Google LogIn Failed')}
                                    theme="filled_black"
                                    shape="pill"
                                />
                                <div className="relative w-full">
                                    <div className="absolute inset-0 flex items-center">
                                        <span className="w-full border-t border-border" />
                                    </div>
                                    <div className="relative flex justify-center text-xs uppercase">
                                        <span className="bg-charcoal px-2 text-muted-foreground italic">Or continue with email</span>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-muted-foreground ml-1">Email Address</label>
                                <div className="relative group">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={18} />
                                    <input
                                        type="email"
                                        placeholder="name@example.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        className="w-full bg-background/50 border border-border rounded-lg py-3 pl-10 pr-4 outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all text-white"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <div className="flex items-center justify-between ml-1">
                                    <label className="text-sm font-medium text-muted-foreground">Password</label>
                                    <Link href="/auth/forgot-password" title="Forgot Password" className="text-xs text-primary hover:underline">Forgot password?</Link>
                                </div>
                                <div className="relative group">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={18} />
                                    <input
                                        type="password"
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                        className="w-full bg-background/50 border border-border rounded-lg py-3 pl-10 pr-4 outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all text-white"
                                    />
                                </div>
                            </div>
                        </CardContent>
                        <CardFooter className="flex flex-col space-y-4 pt-1">
                            <Button type="submit" className="w-full group" disabled={isLoading}>
                                {isLoading ? (
                                    <>
                                        Logging in... <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                                    </>
                                ) : (
                                    <>
                                        Sign In <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform ml-2" />
                                    </>
                                )}
                            </Button>
                            <div className="text-center text-sm text-muted-foreground">
                                Don't have an account? {' '}
                                <Link href="/auth/register" className="text-primary font-semibold hover:underline">Create an account</Link>
                            </div>
                        </CardFooter>
                    </form>
                </Card>
            </div>
        </div>
    );
}
