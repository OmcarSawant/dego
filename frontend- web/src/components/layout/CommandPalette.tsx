"use client";

import React, { useState, useEffect } from 'react';
import {
    Search,
    Command,
    Briefcase,
    Users,
    MessageSquare,
    TrendingUp,
    ArrowRight,
    X,
    History
} from 'lucide-react';
import { clsx } from 'clsx';
import { useRouter } from 'next/navigation';

export default function CommandPalette() {
    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState('');
    const router = useRouter();

    useEffect(() => {
        const down = (e: KeyboardEvent) => {
            if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                setIsOpen((open) => !open);
            }
        };
        document.addEventListener('keydown', down);
        return () => document.removeEventListener('keydown', down);
    }, []);

    const results = [
        { id: '1', title: 'Summer Fitness 2024', category: 'Campaign', icon: Briefcase, href: '/business/campaigns/1' },
        { id: '2', title: 'Discovery', category: 'Global', icon: Users, href: '/search' },
        { id: '3', title: 'Nike Marketing Team', category: 'Message', icon: MessageSquare, href: '/creator/messages' },
        { id: '4', title: 'Revenue Analytics', category: 'Tool', icon: TrendingUp, href: '/business/analytics' },
    ].filter(item => item.title.toLowerCase().includes(query.toLowerCase()));

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] px-4 pointer-events-none">
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-background/60 backdrop-blur-sm pointer-events-auto"
                onClick={() => setIsOpen(false)}
            />

            {/* Palette Container */}
            <div className="w-full max-w-2xl bg-card border border-white/10 rounded-2xl shadow-[0_32px_64px_rgba(0,0,0,0.5)] overflow-hidden pointer-events-auto animate-in slide-in-from-top-4 duration-300">
                {/* Search Bar */}
                <div className="relative h-16 flex items-center px-6 border-b border-white/5 bg-charcoal/30">
                    <Search className="absolute left-6 text-muted-foreground" size={20} />
                    <input
                        autoFocus
                        placeholder="Search anything... (Campaigns, Creators, Messages)"
                        className="w-full bg-transparent border-none outline-none pl-10 pr-12 text-lg font-medium"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                    <div className="absolute right-6 flex items-center gap-2">
                        <span className="text-[10px] bg-background border border-white/10 px-1.5 py-0.5 rounded font-bold text-muted-foreground uppercase">ESC</span>
                        <button onClick={() => setIsOpen(false)} className="text-muted-foreground hover:text-white">
                            <X size={18} />
                        </button>
                    </div>
                </div>

                {/* Results */}
                <div className="max-h-[60vh] overflow-y-auto p-4 space-y-6">
                    {query === '' && (
                        <div>
                            <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-4 mb-3">Recent Searches</h3>
                            <div className="space-y-1">
                                {['Nike Summer', 'Felix Athletics'].map((item) => (
                                    <button key={item} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-forest/10 group text-left transition-colors">
                                        <History size={16} className="text-muted-foreground" />
                                        <span className="text-sm font-medium">{item}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    <div>
                        <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-4 mb-3">
                            {query === '' ? 'Discover' : 'Search Results'}
                        </h3>
                        <div className="space-y-1">
                            {results.length > 0 ? (
                                results.map((item) => (
                                    <button
                                        key={item.id}
                                        onClick={() => {
                                            router.push(item.href);
                                            setIsOpen(false);
                                        }}
                                        className="w-full flex items-center justify-between px-4 py-3 rounded-xl hover:bg-primary/5 border border-transparent hover:border-primary/20 group transition-all"
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 bg-charcoal rounded-lg flex items-center justify-center text-primary border border-white/5 group-hover:border-primary/20">
                                                <item.icon size={20} />
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-bold group-hover:text-primary transition-colors">{item.title}</h4>
                                                <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-black">{item.category}</p>
                                            </div>
                                        </div>
                                        <ArrowRight size={16} className="text-muted-foreground opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all text-primary" />
                                    </button>
                                ))
                            ) : (
                                <div className="p-8 text-center space-y-3">
                                    <div className="w-12 h-12 bg-charcoal rounded-full flex items-center justify-center mx-auto text-muted-foreground">
                                        <Search size={24} />
                                    </div>
                                    <p className="text-sm text-muted-foreground italic">No results found for &quot;{query}&quot;</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="h-12 border-t border-white/5 bg-charcoal/20 flex items-center justify-between px-6">
                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                            <kbd className="bg-background border border-white/10 px-1 py-0.5 rounded font-black">ENT</kbd>
                            <span>to select</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                            <kbd className="bg-background border border-white/10 px-1 py-0.5 rounded font-black">↑↓</kbd>
                            <span>to navigate</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-bold text-primary italic uppercase tracking-widest">
                        <Command size={12} /> DEGO Search Engine
                    </div>
                </div>
            </div>
        </div>
    );
}
