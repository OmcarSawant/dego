"use client";

import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
    Target,
    Calendar,
    DollarSign,
    ListChecks,
    Rocket,
    ArrowRight,
    ArrowLeft,
    Plus,
    Trash2,
    CheckCircle2
} from 'lucide-react';
import { clsx } from 'clsx';

import { useRouter } from 'next/navigation';
import { useToast } from '@/components/ui/Toast';
import { businessService } from '@/lib/services/businessService';

export default function CreateCampaignPage() {
    const router = useRouter();
    const { showToast } = useToast();
    const [step, setStep] = useState(1);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        budget: '',
        deadline: '',
        targetEngagement: '5.0',
        category: 'Tech' // Default category
    });
    const [deliverables, setDeliverables] = useState(['']);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handlePublish = async () => {
        setIsSubmitting(true);
        try {
            await businessService.createCampaign({
                ...formData,
                budget: parseFloat(formData.budget),
                deliverables: deliverables.filter(d => d.trim() !== '')
            });
            showToast("Campaign published successfully!", "success");
            router.push('/business');
        } catch (error) {
            console.error('Failed to publish campaign', error);
            showToast("Failed to publish campaign. Please check all fields.", "error");
        } finally {
            setIsSubmitting(false);
        }
    };

    const steps = [
        { id: 1, label: 'Basics' },
        { id: 2, label: 'Logistics' },
        { id: 3, label: 'Review' }
    ];

    return (
        <DashboardLayout role="business">
            <div className="max-w-3xl mx-auto space-y-8 pb-20">
                {/* Header & Stepper */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div className="space-y-1">
                        <h1 className="text-4xl font-black italic tracking-tight uppercase">Launch <span className="text-primary">Campaign</span></h1>
                        <p className="text-muted-foreground">Step {step}: {steps.find(s => s.id === step)?.label}</p>
                    </div>

                    <div className="flex items-center gap-2">
                        {steps.map((s, i) => (
                            <React.Fragment key={s.id}>
                                <div className={clsx(
                                    "w-8 h-8 rounded-lg flex items-center justify-center font-black italic text-sm transition-all duration-500",
                                    step >= s.id ? "bg-primary text-secondary" : "bg-white/5 text-muted-foreground border border-white/10"
                                )}>
                                    {step > s.id ? <CheckCircle2 size={16} /> : s.id}
                                </div>
                                {i < steps.length - 1 && (
                                    <div className={clsx(
                                        "w-8 h-[2px] rounded-full transition-colors duration-500",
                                        step > s.id ? "bg-primary" : "bg-white/5"
                                    )} />
                                )}
                            </React.Fragment>
                        ))}
                    </div>
                </div>

                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {step === 1 && (
                        <Card className="bg-charcoal/50 border-primary/20">
                            <CardHeader>
                                <CardTitle>Campaign Foundations</CardTitle>
                                <CardDescription>Define the core identity of your sponsorship opportunity.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Campaign Title</label>
                                    <input
                                        name="title"
                                        value={formData.title}
                                        onChange={handleInputChange}
                                        placeholder="e.g. Summer Fitness 2024 Product Launch"
                                        className="w-full bg-background border border-border rounded-xl py-4 px-5 outline-none focus:border-primary transition-all font-medium"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Mission / Description</label>
                                    <textarea
                                        name="description"
                                        value={formData.description}
                                        onChange={handleInputChange}
                                        rows={5}
                                        placeholder="What are you trying to achieve? Describe your requirements..."
                                        className="w-full bg-background border border-border rounded-xl py-4 px-5 outline-none focus:border-primary transition-all resize-none font-medium text-sm leading-relaxed"
                                    />
                                </div>
                            </CardContent>
                            <CardFooter>
                                <Button className="w-full h-14 text-lg gap-2" onClick={() => setStep(2)}>
                                    Next Step: Logistics <ArrowRight size={20} />
                                </Button>
                            </CardFooter>
                        </Card>
                    )}

                    {step === 2 && (
                        <Card className="bg-charcoal/50 border-primary/20">
                            <CardHeader>
                                <CardTitle>Logistics & Deliverables</CardTitle>
                                <CardDescription>Identify the budget and specific requirements for creators.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-8">
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Budget ($)</label>
                                        <div className="relative">
                                            <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                                            <input
                                                type="number"
                                                name="budget"
                                                value={formData.budget}
                                                onChange={handleInputChange}
                                                placeholder="5000"
                                                className="w-full bg-background border border-border rounded-xl py-4 pl-12 pr-4 outline-none focus:border-primary transition-all font-bold text-primary"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Deadline</label>
                                        <div className="relative">
                                            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                                            <input
                                                type="date"
                                                name="deadline"
                                                value={formData.deadline}
                                                onChange={handleInputChange}
                                                className="w-full bg-background border border-border rounded-xl py-4 pl-12 pr-4 outline-none focus:border-primary transition-all font-medium"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Target Engagement Rate (%)</label>
                                    <div className="relative">
                                        <Target className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                                        <input
                                            type="number"
                                            step="0.1"
                                            name="targetEngagement"
                                            value={formData.targetEngagement}
                                            onChange={handleInputChange}
                                            placeholder="5.0"
                                            className="w-full bg-background border border-border rounded-xl py-4 pl-12 pr-4 outline-none focus:border-primary transition-all font-bold text-primary"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1 flex items-center justify-between">
                                        Required Deliverables
                                        <button
                                            onClick={() => setDeliverables([...deliverables, ''])}
                                            className="text-primary hover:text-white transition-colors flex items-center gap-1 normal-case"
                                        >
                                            <Plus size={14} /> Add New
                                        </button>
                                    </label>
                                    <div className="space-y-3">
                                        {deliverables.map((d, i) => (
                                            <div key={i} className="flex gap-2 group">
                                                <input value={d}
                                                    onChange={(e) => {
                                                        const newDeliverables = [...deliverables];
                                                        newDeliverables[i] = e.target.value;
                                                        setDeliverables(newDeliverables);
                                                    }}
                                                    placeholder="e.g. 15s Instagram Story with swipe-up"
                                                    className="flex-1 bg-background border border-border rounded-xl py-3 px-5 outline-none focus:border-primary transition-all text-sm font-medium"
                                                />
                                                {deliverables.length > 1 && (
                                                    <button
                                                        onClick={() => setDeliverables(deliverables.filter((_, idx) => idx !== i))}
                                                        className="text-muted-foreground hover:text-destructive p-3 transition-colors"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </CardContent>
                            <CardFooter className="flex gap-4">
                                <Button variant="outline" className="h-14 px-8" onClick={() => setStep(1)}>
                                    <ArrowLeft size={20} /> Back
                                </Button>
                                <Button className="flex-1 h-14 text-lg gap-2" onClick={() => setStep(3)}>
                                    Review Details <ArrowRight size={20} />
                                </Button>
                            </CardFooter>
                        </Card>
                    )}

                    {step === 3 && (
                        <Card className="bg-forest/10 border-primary/20">
                            <CardHeader className="text-center pb-2">
                                <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4 text-primary animate-bounce">
                                    <Rocket size={32} />
                                </div>
                                <CardTitle className="text-2xl">Final Review</CardTitle>
                                <CardDescription>Your campaign is configured and ready to go live.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6 py-8">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-4 rounded-2xl bg-black/20 border border-white/5">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Total Budget</p>
                                        <p className="text-xl font-black italic text-primary font-mono">${parseFloat(formData.budget).toLocaleString() || '0'}</p>
                                    </div>
                                    <div className="p-4 rounded-2xl bg-black/20 border border-white/5">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Deadline</p>
                                        <p className="text-xl font-black italic text-white">{formData.deadline || 'Not set'}</p>
                                    </div>
                                </div>
                                <div className="p-6 rounded-2xl bg-black/20 border border-white/5 space-y-4">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Deliverables Summary</p>
                                    <div className="space-y-2">
                                        {deliverables.map((d, i) => d.trim() !== '' && (
                                            <div key={i} className="flex items-center gap-3 text-sm font-medium text-white/90">
                                                <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                                                {d}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div className="flex items-start gap-3 p-4 bg-primary/5 rounded-xl border border-primary/10">
                                    <CheckCircle2 size={18} className="text-primary shrink-0 mt-0.5" />
                                    <p className="text-xs text-muted-foreground leading-relaxed">
                                        By publishing, this campaign will be visible to all verified creators matching your niche. Escrow funds will be requested upon deal acceptance.
                                    </p>
                                </div>
                            </CardContent>
                            <CardFooter className="flex gap-4">
                                <Button variant="outline" className="h-14 px-8" onClick={() => setStep(2)}>
                                    <ArrowLeft size={20} /> Back
                                </Button>
                                <Button
                                    className="flex-1 h-14 text-lg font-black uppercase italic tracking-wider shadow-2xl shadow-primary/20"
                                    onClick={handlePublish}
                                    disabled={isSubmitting}
                                >
                                    {isSubmitting ? 'Publishing...' : 'Publish Campaign Now'}
                                </Button>
                            </CardFooter>
                        </Card>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}
