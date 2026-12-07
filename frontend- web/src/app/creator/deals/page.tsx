"use client";

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { creatorService, Deal } from '@/lib/services/creatorService';
import { useAuthStore } from '@/store/authStore';
import { useToast } from '@/components/ui/Toast';
import { Briefcase, Search, Filter, ExternalLink, Loader2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/Skeleton';

export default function DealsPage() {
    const { user } = useAuthStore();
    const { showToast } = useToast();
    const [deals, setDeals] = useState<Deal[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [applyingId, setApplyingId] = useState<string | null>(null);

    useEffect(() => {
        async function fetchDeals() {
            try {
                const data = await creatorService.getAvailableDeals();
                setDeals(data);
            } catch (error) {
                console.error('Error fetching deals:', error);
            } finally {
                setIsLoading(false);
            }
        }
        fetchDeals();
    }, []);

    const filteredDeals = deals.filter(deal =>
        deal.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        deal.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        deal.businessName.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleApply = async (deal: Deal) => {
        if (!user) {
            showToast("Please login to apply", "error");
            return;
        }

        setApplyingId(deal.id);
        try {
            // Submit the real application — backend also creates a chat thread
            await creatorService.applyToDeal(deal.id);

            showToast("Application submitted successfully!", "success");

            // Update local state to reflect applied status
            setDeals(prev => prev.map(d =>
                d.id === deal.id ? { ...d, status: 'applied' as const } : d
            ));
        } catch (error: any) {
            console.error('Apply failed:', error);
            const message = error?.response?.data?.message || "Failed to submit application";
            showToast(message, "error");
        } finally {
            setApplyingId(null);
        }
    };

    return (
        <DashboardLayout role="creator">
            <div className="space-y-8 pb-12">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h1 className="text-4xl font-black italic tracking-tight uppercase">
                            Find <span className="text-primary underline underline-offset-8">Opportunities</span>
                        </h1>
                        <p className="text-muted-foreground font-medium italic mt-2">Discover brands looking for creators like you.</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                            <input
                                type="text"
                                placeholder="Search campaigns..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="h-12 w-64 bg-charcoal border border-white/10 rounded-xl pl-10 pr-4 text-sm focus:border-primary transition-colors outline-none"
                            />
                        </div>
                        <Button variant="outline" className="h-12 px-4 gap-2">
                            <Filter size={18} /> Filters
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {isLoading ? (
                        Array(6).fill(0).map((_, i) => (
                            <Skeleton key={i} className="h-64 rounded-2xl" />
                        ))
                    ) : (
                        filteredDeals.map((deal) => (
                            <Card key={deal.id} className="bg-charcoal border-forest/10 hover:border-primary/50 transition-all group relative overflow-hidden">
                                <CardHeader>
                                    <div className="flex items-center justify-between mb-4">
                                        <span className="px-3 py-1 bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest rounded-full border border-primary/20">
                                            {deal.category}
                                        </span>
                                        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                                            Ends {deal.deadline}
                                        </span>
                                    </div>
                                    <CardTitle className="text-xl italic font-black group-hover:text-primary transition-colors">
                                        {deal.title}
                                    </CardTitle>
                                    <CardDescription className="text-sm font-medium line-clamp-2 mt-2">
                                        {deal.description}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="pt-6 border-t border-white/5 flex items-center justify-between">
                                        <div>
                                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Budget</p>
                                            <p className="text-2xl font-black italic text-primary">${deal.budget?.toLocaleString() || '0'}</p>
                                        </div>
                                        <Button
                                            onClick={() => handleApply(deal)}
                                            disabled={applyingId === deal.id || deal.status === 'applied'}
                                            className="italic font-black uppercase tracking-widest gap-2"
                                        >
                                            {applyingId === deal.id ? (
                                                <Loader2 size={14} className="animate-spin" />
                                            ) : (
                                                <ExternalLink size={14} />
                                            )}
                                            {deal.status === 'applied' ? 'Applied' : applyingId === deal.id ? 'Applying...' : 'Apply'}
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}
