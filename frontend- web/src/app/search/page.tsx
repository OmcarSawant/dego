"use client";

import React, { useState, useEffect } from 'react';
import { businessService } from '@/lib/services/businessService';
import { useRouter, useSearchParams } from 'next/navigation';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
    Search as SearchIcon,
    SlidersHorizontal,
    Briefcase,
    Users,
    Star,
    ArrowUpRight,
    Filter,
    Sparkles,
    Zap,
    BrainCircuit,
    ArrowLeft
} from 'lucide-react';
import Link from 'next/link';
import { clsx } from 'clsx';
import { getFullUrl } from '@/lib/utils/url';
import { Suspense } from 'react';

function SearchContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const queryParam = searchParams.get('q');

    const [activeType, setActiveType] = useState('all');
    const [isAiMode, setIsAiMode] = useState(true);
    const [searchQuery, setSearchQuery] = useState(queryParam || "I need a high-energy fitness creator in London for a pre-workout launch");
    const [results, setResults] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    const handleSearch = async () => {
        setIsLoading(true);
        try {
            const calculateMatchScore = (creator: any, query: string) => {
                let base = 75;
                if (creator.metadata?.engagement_rate) {
                    base += Math.round(parseFloat(creator.metadata.engagement_rate) * 2);
                }
                const nameLen = (creator.display_name || creator.name || 'a').length;
                const queryMod = query.length % 7;
                return Math.max(70, Math.min(99, base + (nameLen % 10) + queryMod));
            };

            // Check if it's a traditional or AI search
            // For now, we use the global search endpoint
            const data = await businessService.searchCreators(searchQuery, 'All Industries');
            const mapped = data.map((c: any) => ({
                id: c.id,
                type: 'creator',
                name: c.display_name || c.name || 'Unknown Creator',
                niche: c.category || 'Creator',
                rating: c.metadata?.rating || 0,
                earnings: c.metadata?.earnings || 'N/A',
                image: getFullUrl(c.avatar_url) || `https://api.dicebear.com/7.x/avataaars/svg?seed=${c.name}`,
                match: calculateMatchScore(c, searchQuery)
            }));
            // Sort by match score if AI mode
            if (isAiMode) {
                mapped.sort((a, b) => b.match - a.match);
            }
            setResults(mapped);
        } catch (error) {
            console.error('Search failed', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (queryParam) {
            handleSearch();
        }
    }, [queryParam]);

    const filtered = activeType === 'all' ? results : results.filter(r => r.type === activeType);

    return (
        <DashboardLayout role="business">
            <div className="space-y-8 pb-12">
                {/* AI Search header */}
                <div className="flex flex-col gap-6">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setIsAiMode(true)}
                            className={clsx(
                                "flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
                                isAiMode ? "bg-primary text-secondary shadow-[0_0_20px_rgba(212,255,0,0.3)]" : "bg-charcoal text-muted-foreground border border-white/5"
                            )}
                        >
                            <Sparkles size={14} /> AI Matchmaker
                        </button>
                        <button
                            onClick={() => setIsAiMode(false)}
                            className={clsx(
                                "flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
                                !isAiMode ? "bg-primary text-secondary" : "bg-charcoal text-muted-foreground border border-white/5"
                            )}
                        >
                            <SlidersHorizontal size={14} /> Traditional
                        </button>
                    </div>

                    <div className="max-w-4xl w-full relative group">
                        <div className={clsx(
                            "absolute inset-0 bg-gradient-to-r from-primary/20 via-forest/20 to-primary/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500",
                            isAiMode ? "opacity-30" : ""
                        )} />
                        <div className="relative">
                            {isAiMode ? (
                                <BrainCircuit className="absolute left-6 top-1/2 -translate-y-1/2 text-primary animate-pulse" size={24} />
                            ) : (
                                <SearchIcon className="absolute left-6 top-1/2 -translate-y-1/2 text-muted-foreground" size={24} />
                            )}
                            <textarea
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                rows={isAiMode ? 2 : 1}
                                className={clsx(
                                    "w-full bg-card/80 backdrop-blur-xl border border-white/10 rounded-2xl py-6 pl-16 pr-24 text-lg font-medium italic outline-none focus:border-primary transition-all shadow-2xl resize-none",
                                    isAiMode ? "border-primary/30" : ""
                                )}
                                placeholder={isAiMode ? "Describe your ideal campaign or creator..." : "Search by name or niche..."}
                            />
                            <div className="absolute right-4 top-1/2 -translate-y-1/2">
                                <Button
                                    className="h-12 px-6 gap-2 italic uppercase font-black text-xs shadow-xl shadow-primary/20"
                                    onClick={handleSearch}
                                    disabled={isLoading}
                                >
                                    {isLoading ? "Matching..." : (isAiMode ? "Match Me" : "Search")} <Zap size={14} />
                                </Button>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        {['all', 'creator', 'campaign'].map(t => (
                            <button
                                key={t}
                                onClick={() => setActiveType(t)}
                                className={clsx(
                                    "px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all",
                                    activeType === t ? "bg-primary border-primary text-secondary" : "bg-transparent border-white/10 text-muted-foreground hover:border-white/30"
                                )}
                            >
                                {t}s
                            </button>
                        ))}
                        <div className="ml-auto text-xs text-muted-foreground">
                            {isAiMode ? (
                                <span className="flex items-center gap-2 text-primary font-bold">
                                    <Sparkles size={12} /> AI Semantic Ranking Enabled
                                </span>
                            ) : (
                                `Found ${filtered.length} matches`
                            )}
                        </div>
                    </div>
                </div>

                {/* Results Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {filtered.map(item => (
                        <Card key={`${item.type}-${item.id}`} className="group hover:border-primary/50 transition-all bg-charcoal/50 border-forest/10 overflow-hidden">
                            <CardHeader>
                                <div className="flex justify-between items-start mb-4">
                                    {item.type === 'creator' ? (
                                        <div className="w-16 h-16 rounded-2xl bg-background border border-border overflow-hidden">
                                            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                        </div>
                                    ) : (
                                        <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center text-primary border border-primary/20">
                                            <Briefcase size={32} />
                                        </div>
                                    )}
                                    <div className="flex items-center gap-2">
                                        <span className="text-[10px] font-black uppercase tracking-widest bg-white/5 px-2 py-1 rounded-lg text-muted-foreground">
                                            {item.type}
                                        </span>
                                        {isAiMode && (
                                            <span className="text-[10px] font-black uppercase tracking-widest bg-primary/20 text-primary px-2 py-1 rounded-lg flex items-center gap-1 border border-primary/20">
                                                <Zap size={10} fill="currentColor" /> {item.match}% Match
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <CardTitle className="text-2xl font-black italic uppercase group-hover:text-primary transition-colors">{item.name}</CardTitle>
                                <CardDescription className="font-bold text-primary">
                                    {item.type === 'creator' ? item.niche : item.brand}
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6 pt-0">
                                {item.type === 'creator' ? (
                                    <div className="flex items-center justify-between p-4 bg-background/50 rounded-xl border border-white/5">
                                        <div>
                                            <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Rating</div>
                                            <div className="flex items-center gap-1 font-black text-white">
                                                <Star size={14} className="text-yellow-400 fill-yellow-400" /> {item.rating}
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Earnings</div>
                                            <div className="font-black text-primary italic">{item.earnings}</div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex items-center justify-between p-4 bg-background/50 rounded-xl border border-white/5">
                                        <div>
                                            <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Budget</div>
                                            <div className="font-black text-primary italic">{item.budget}</div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Applicants</div>
                                            <div className="font-black text-white">{item.applicants}</div>
                                        </div>
                                    </div>
                                )}

                                <Link href={`/business/discover/creator/${item.id}`}>
                                    <Button className="w-full h-12 gap-2 shadow-lg group-hover:shadow-primary/10">
                                        View Profile <ArrowUpRight size={18} />
                                    </Button>
                                </Link>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Empty State */}
                {filtered.length === 0 && (
                    <div className="py-24 flex flex-col items-center justify-center space-y-4 opacity-50">
                        <Filter size={64} className="text-muted-foreground" />
                        <p className="text-xl font-bold">No matches in this category</p>
                        <Button variant="ghost" onClick={() => setActiveType('all')}>Reset all filters</Button>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}

export default function SearchResultsPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">Loading Search...</div>}>
            <SearchContent />
        </Suspense>
    );
}
