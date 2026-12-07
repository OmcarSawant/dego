"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { ArrowRight, CheckCircle2, Image as ImageIcon, MapPin, Target } from 'lucide-react';
import { creatorService } from '@/lib/services/creatorService';
import { useAuthStore } from '@/store/authStore';
import { useToast } from '@/components/ui/Toast';

export default function CreatorOnboarding() {
    const [step, setStep] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const { user } = useAuthStore();
    const router = useRouter();
    const { showToast } = useToast();

    // Form Stats
    const [formData, setFormData] = useState({
        bio: '',
        location: '',
        niche: 'Lifestyle',
        target_engagement: '',
        rate_post: '',
        rate_story: '',
        rate_video: ''
    });

    const niches = ['Lifestyle', 'Tech', 'Fashion', 'Gaming', 'Fitness', 'Travel', 'Food', 'Business', 'Other'];

    const handleNext = () => setStep(step + 1);
    const handleBack = () => setStep(step - 1);

    const handleSubmit = async () => {
        setIsLoading(true);
        try {
            const updatePayload = {
                bio: formData.bio,
                location: formData.location,
                niche: formData.niche,
                metadata: {
                    rates: {
                        post: Number(formData.rate_post),
                        story: Number(formData.rate_story),
                        video: Number(formData.rate_video)
                    },
                    target_engagement: Number(formData.target_engagement),
                    onboarding_completed: true
                }
            };

            await creatorService.updateProfile(updatePayload);
            showToast('Profile completed successfully!', 'success');
            router.push('/creator');
        } catch (error: any) {
            showToast(error?.response?.data?.message || 'Failed to complete profile', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden">
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px]" />

            <div className="w-full max-w-xl z-10 space-y-8">
                <div className="flex flex-col items-center text-center space-y-2">
                    <h1 className="text-4xl font-extrabold tracking-tight text-white uppercase italic">Complete Your Profile</h1>
                    <p className="text-muted-foreground max-w-sm">Help brands discover you by adding a few more details to your profile.</p>
                </div>

                <div className="flex justify-center mb-8 gap-2">
                    {[1, 2, 3].map((s) => (
                        <div key={s} className={`h-2 w-16 rounded-full transition-colors ${s <= step ? 'bg-primary' : 'bg-white/10'}`} />
                    ))}
                </div>

                <Card className="border-primary/20 bg-charcoal/50 backdrop-blur-xl animate-in zoom-in-95 duration-300">
                    <CardContent className="pt-6">
                        {step === 1 && (
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">About You (Bio)</label>
                                    <textarea
                                        value={formData.bio}
                                        onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                                        className="w-full bg-background/50 border border-border rounded-lg py-3 px-4 outline-none focus:border-primary transition-all text-white min-h-[120px]"
                                        placeholder="Tell brands what makes your content unique..."
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Location</label>
                                    <div className="relative">
                                        <MapPin className="absolute left-3 top-3.5 text-muted-foreground" size={18} />
                                        <input
                                            type="text"
                                            value={formData.location}
                                            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                            className="w-full bg-background/50 border border-border rounded-lg py-3 pl-10 pr-4 outline-none focus:border-primary transition-all text-white"
                                            placeholder="e.g. New York, USA"
                                        />
                                    </div>
                                </div>
                                <Button onClick={handleNext} disabled={!formData.bio || !formData.location} className="w-full h-12 uppercase font-bold tracking-widest">
                                    Continue <ArrowRight size={18} className="ml-2" />
                                </Button>
                            </div>
                        )}

                        {step === 2 && (
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Primary Niche</label>
                                    <div className="grid grid-cols-3 gap-3">
                                        {niches.map((niche) => (
                                            <div
                                                key={niche}
                                                onClick={() => setFormData({ ...formData, niche })}
                                                className={`cursor-pointer text-center py-2 px-3 rounded-lg border text-sm font-bold transition-all ${formData.niche === niche
                                                        ? 'bg-primary/10 border-primary text-primary'
                                                        : 'bg-background/50 border-white/10 text-muted-foreground hover:border-white/30'
                                                    }`}
                                            >
                                                {niche}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Target Engagement (%)</label>
                                    <div className="relative">
                                        <Target className="absolute left-3 top-3.5 text-muted-foreground" size={18} />
                                        <input
                                            type="number"
                                            step="0.1"
                                            value={formData.target_engagement}
                                            onChange={(e) => setFormData({ ...formData, target_engagement: e.target.value })}
                                            className="w-full bg-background/50 border border-border rounded-lg py-3 pl-10 pr-4 outline-none focus:border-primary transition-all text-white"
                                            placeholder="e.g. 5.5"
                                        />
                                    </div>
                                </div>

                                <div className="flex gap-4 pt-4">
                                    <Button onClick={handleBack} variant="outline" className="flex-1 h-12">Back</Button>
                                    <Button onClick={handleNext} disabled={!formData.target_engagement} className="flex-1 h-12 uppercase font-bold tracking-widest">
                                        Continue <ArrowRight size={18} className="ml-2" />
                                    </Button>
                                </div>
                            </div>
                        )}

                        {step === 3 && (
                            <div className="space-y-6">
                                <div>
                                    <h3 className="text-lg font-bold mb-1">Standard Rates ($)</h3>
                                    <p className="text-xs text-muted-foreground mb-4">Set your expected base rates for different content types. Brands will see these as estimates.</p>
                                </div>

                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Static Post</label>
                                        <div className="relative">
                                            <ImageIcon className="absolute left-3 top-3.5 text-muted-foreground" size={18} />
                                            <input
                                                type="number"
                                                value={formData.rate_post}
                                                onChange={(e) => setFormData({ ...formData, rate_post: e.target.value })}
                                                className="w-full bg-background/50 border border-border rounded-lg py-3 pl-10 pr-4 outline-none focus:border-primary transition-all text-white"
                                                placeholder="e.g. 150"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Story / Short</label>
                                        <div className="relative">
                                            <ImageIcon className="absolute left-3 top-3.5 text-muted-foreground" size={18} />
                                            <input
                                                type="number"
                                                value={formData.rate_story}
                                                onChange={(e) => setFormData({ ...formData, rate_story: e.target.value })}
                                                className="w-full bg-background/50 border border-border rounded-lg py-3 pl-10 pr-4 outline-none focus:border-primary transition-all text-white"
                                                placeholder="e.g. 100"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Dedicated Video</label>
                                        <div className="relative">
                                            <ImageIcon className="absolute left-3 top-3.5 text-muted-foreground" size={18} />
                                            <input
                                                type="number"
                                                value={formData.rate_video}
                                                onChange={(e) => setFormData({ ...formData, rate_video: e.target.value })}
                                                className="w-full bg-background/50 border border-border rounded-lg py-3 pl-10 pr-4 outline-none focus:border-primary transition-all text-white"
                                                placeholder="e.g. 500"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="flex gap-4 pt-4">
                                    <Button onClick={handleBack} variant="outline" className="flex-1 h-12">Back</Button>
                                    <Button onClick={handleSubmit} disabled={isLoading || !formData.rate_post || !formData.rate_story || !formData.rate_video} className="flex-1 h-12 uppercase font-bold tracking-widest">
                                        {isLoading ? 'Saving...' : 'Complete Profile'} <CheckCircle2 size={18} className="ml-2" />
                                    </Button>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
