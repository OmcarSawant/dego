"use client";

import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
    Search,
    Filter,
    Users,
    Star,
    TrendingUp,
    Mail,
    CheckCircle2,
    Instagram,
    Youtube,
    Twitter
} from 'lucide-react';
import { clsx } from 'clsx';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useToast } from '@/components/ui/Toast';
import { businessService } from '@/lib/services/businessService';
import { messageService } from '@/lib/services/messageService';
import { useAuthStore } from '@/store/authStore';

export default function CreatorSearchPage() {
    const { showToast } = useToast();
    const router = useRouter();
    const { user } = useAuthStore();
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All Industries');
    const [creators, setCreators] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isActionLoading, setIsActionLoading] = useState<string | null>(null);

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            fetchCreators();
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [searchQuery, selectedCategory]);

    const fetchCreators = async () => {
        setIsLoading(true);
        try {
            const data = await businessService.searchCreators(searchQuery, selectedCategory);
            setCreators(data);
        } catch (error) {
            console.error('Error fetching creators:', error);
            showToast('Failed to fetch creators', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    const handleMessageCreator = async (creatorId: string, creatorName: string) => {
        if (!user) {
            showToast("Please login to message creators", "error");
            return;
        }

        setIsActionLoading(creatorId);
        showToast(`Opening chat with ${creatorName}...`, "info");

        try {
            const thread = await messageService.startConversation(creatorId, user.id);
            if (thread) {
                // Send initial message
                await messageService.sendMessage(thread.id, "Hi, I'm interested in working with you on a campaign!");
                router.push(`/business/messages?threadId=${thread.id}`);
            } else {
                throw new Error("Thread creation failed");
            }
        } catch (error) {
            console.error('Failed to start conversation:', error);
            showToast("Failed to open messenger.", "error");
        } finally {
            setIsActionLoading(null);
        }
    };

    const filteredCreators = creators;

    return (
        <DashboardLayout role="business">
            <div className="space-y-8">
                {/* Header & Search */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Browse Creators</h1>
                        <p className="text-muted-foreground mt-1">Discover elite talent for your next campaign.</p>
                    </div>
                    <div className="flex-1 max-w-xl flex gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                            <input
                                placeholder="Search by name, niche, or keyword..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-charcoal border border-border rounded-xl py-3 pl-10 pr-4 outline-none focus:border-primary transition-all text-sm"
                            />
                        </div>
                        <Button
                            variant="outline"
                            className="gap-2 shrink-0 h-12"
                            onClick={async () => {
                                try {
                                    const filters = await businessService.getDiscoverFilters();
                                    const niches = filters?.niches?.slice(0, 4).join(', ') || 'Tech, Fashion, Fitness';
                                    showToast(`Available filters — Niches: ${niches}`, "info");
                                } catch {
                                    showToast("Use the category chips below to filter creators", "info");
                                }
                            }}
                        >
                            <Filter size={18} /> Filters
                        </Button>
                    </div>
                </div>

                {/* Categories Bar */}
                <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none">
                    {['All Industries', 'Tech', 'Fashion', 'Fitness', 'Lifestyle', 'Gaming', 'Education'].map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setSelectedCategory(cat)}
                            className={clsx(
                                "px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest whitespace-nowrap transition-all border",
                                selectedCategory === cat ? "bg-primary text-secondary border-primary" : "bg-charcoal border-border text-muted-foreground hover:border-primary/50"
                            )}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                {/* Results Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {isLoading ? (
                        Array(6).fill(0).map((_, i) => (
                            <Card key={i} className="h-64 rounded-xl bg-charcoal animate-pulse" />
                        ))
                    ) : (
                        filteredCreators.map((creator) => (
                            <Card key={creator.id} className="group hover:border-primary/50 transition-all bg-charcoal/50 overflow-hidden">
                                <Link href={`/creators/${creator.id}`}>
                                    <CardHeader className="relative p-0 h-32 overflow-hidden bg-gradient-to-br from-forest to-charcoal">
                                        <div className="absolute inset-0 bg-primary/5 group-hover:bg-primary/10 transition-colors" />
                                        <div className="absolute -bottom-6 left-6">
                                            <img
                                                src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${creator.display_name || creator.name || 'User'}`}
                                                className="w-16 h-16 rounded-2xl border-4 border-[#1a1a1a] bg-charcoal"
                                                alt={creator.display_name || creator.name}
                                            />
                                        </div>
                                    </CardHeader>
                                </Link>
                                <CardContent className="pt-8 space-y-4">
                                    <Link href={`/creators/${creator.id}`}>
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <h3 className="font-bold text-lg group-hover:text-primary transition-colors">
                                                    {creator.display_name || creator.name || 'Unnamed Creator'}
                                                </h3>
                                                {creator.is_verified && <CheckCircle2 size={16} className="text-primary" />}
                                            </div>
                                            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{creator.niche || 'Niche not specified'}</p>
                                        </div>
                                    </Link>

                                    <div className="grid grid-cols-3 gap-4 py-4 border-y border-white/5">
                                        <div className="text-center">
                                            <p className="text-sm font-bold text-white">{creator.followers_count?.toLocaleString() || '0'}</p>
                                            <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter">Followers</p>
                                        </div>
                                        <div className="text-center border-x border-white/5 px-2">
                                            <p className="text-sm font-bold text-white">{creator.engagement_rate || '0%'}</p>
                                            <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter">Engagement</p>
                                        </div>
                                        <div className="text-center">
                                            <p className="text-sm font-bold text-white flex items-center justify-center">
                                                {creator.primary_platform || 'N/A'}
                                            </p>
                                            <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter">Platform</p>
                                        </div>
                                    </div>

                                    <div className="flex gap-2 pt-2">
                                        <Link href={`/creators/${creator.id}`} className="flex-1">
                                            <Button variant="secondary" className="w-full h-10 text-xs">View Profile</Button>
                                        </Link>
                                        <Button
                                            className="h-10 w-10 p-0 shrink-0"
                                            onClick={() => handleMessageCreator(creator.id, creator.display_name || creator.name || 'Creator')}
                                            disabled={isActionLoading === creator.id}
                                        >
                                            <Mail size={18} className={clsx(isActionLoading === creator.id && "animate-pulse")} />
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))
                    )}
                </div>
                {filteredCreators.length === 0 && !isLoading && (
                    <div className="text-center py-20 bg-charcoal/20 rounded-3xl border border-dashed border-white/10">
                        <p className="text-muted-foreground">No creators found matching your criteria.</p>
                        <Button variant="ghost" className="mt-4 text-primary" onClick={() => { setSearchQuery(''); setSelectedCategory('All Industries'); }}>
                            Clear all filters
                        </Button>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
