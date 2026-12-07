"use client";

import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
    Users, Star, MessageSquare, DollarSign, Clock,
    TrendingUp, Search, Filter, ChevronRight, Zap,
    Building, BarChart3, Plus, Heart, X
} from 'lucide-react';
import { clsx } from 'clsx';

type RelStatus = 'Active' | 'In Talks' | 'Past' | 'Prospect';

interface Creator {
    id: number;
    name: string;
    handle: string;
    niche: string;
    status: RelStatus;
    totalDeals: number;
    totalSpend: number;
    avgRating: number;
    lastContact: string;
    notes: string;
    followers: string;
}

const MOCK_CREATORS: Creator[] = [];

const STATUS_STYLE: Record<RelStatus, string> = {
    Active: 'text-primary bg-primary/10',
    'In Talks': 'text-blue-400 bg-blue-400/10',
    Past: 'text-muted-foreground bg-white/5',
    Prospect: 'text-orange-400 bg-orange-400/10',
};

function NoteModal({ creator, onClose, onSave }: { creator: Creator; onClose: () => void; onSave: (id: number, note: string) => void }) {
    const [note, setNote] = useState(creator.notes);

    const handleSave = () => {
        // Persist to localStorage
        const storageKey = `crm_notes_${creator.id}`;
        localStorage.setItem(storageKey, note);
        onSave(creator.id, note);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-background/80 backdrop-blur-xl" onClick={onClose} />
            <div className="relative w-full max-w-lg bg-charcoal border border-white/10 rounded-3xl shadow-2xl p-8 space-y-5 animate-in zoom-in-95 duration-300">
                <div className="flex items-center justify-between">
                    <h3 className="text-xl font-black italic uppercase">Notes — <span className="text-primary">{creator.name}</span></h3>
                    <button onClick={onClose} className="text-muted-foreground hover:text-white p-1 rounded-full hover:bg-white/5 transition"><X size={18} /></button>
                </div>
                <textarea
                    value={note}
                    onChange={e => setNote(e.target.value)}
                    rows={5}
                    className="w-full bg-background border border-white/10 rounded-xl p-4 text-sm text-white italic outline-none focus:border-primary/50 transition resize-none leading-relaxed"
                />
                <div className="flex gap-3">
                    <Button className="flex-1 h-11 italic font-black uppercase text-xs gap-2" onClick={handleSave}>Save Notes</Button>
                    <Button variant="outline" className="h-11 px-5 italic font-black uppercase text-xs border-white/10" onClick={onClose}>Cancel</Button>
                </div>
            </div>
        </div>
    );
}

import { businessService } from '@/lib/services/businessService';

export default function CreatorCRMPage() {
    const [creators, setCreators] = useState<Creator[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState<RelStatus | 'All'>('All');
    const [selectedCreator, setSelectedCreator] = useState<Creator | null>(null);
    const [noteCreator, setNoteCreator] = useState<Creator | null>(null);

    React.useEffect(() => {
        const fetchData = async () => {
            try {
                const crmList = await businessService.getCrmCreators();
                const mapped: Creator[] = crmList.map((c: any) => ({
                    id: c.id,
                    name: c.name || 'Unknown Creator',
                    handle: c.handle || `@${(c.name || 'creator').toLowerCase().replace(/\s+/g, '')}`,
                    niche: c.niche || 'General',
                    status: c.status || 'Prospect',
                    totalDeals: c.collaborationsCount || 0,
                    totalSpend: c.totalSpend || 0,
                    avgRating: c.rating || 0,
                    lastContact: c.lastContact && c.lastContact !== 'Never' ? new Date(c.lastContact).toLocaleDateString() : 'Never',
                    notes: c.notes || '',
                    followers: c.followers_count?.toLocaleString() || '0'
                }));
                setCreators(mapped);
            } catch (error) {
                console.error('Failed to fetch CRM data', error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

    const filtered = creators.filter(c => {
        const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) || c.handle.toLowerCase().includes(search.toLowerCase());
        const matchFilter = filter === 'All' || c.status === filter;
        return matchSearch && matchFilter;
    });

    const totalSpend = creators.reduce((a, c) => a + c.totalSpend, 0);

    return (
        <DashboardLayout role="business">
            <div className="space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <h1 className="text-4xl font-black italic uppercase tracking-tight">Creator <span className="text-primary underline">CRM</span></h1>
                        <p className="text-muted-foreground mt-2 font-medium italic">Track relationships, spend, and notes across all creator partnerships.</p>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                        { label: 'Total Creators', value: creators.length, icon: Users, color: 'text-primary' },
                        { label: 'Active Deals', value: creators.filter(c => c.status === 'Active').length, icon: Heart, color: 'text-pink-400' },
                        { label: 'Total Spend', value: `$${(totalSpend / 1000).toFixed(1)}K`, icon: DollarSign, color: 'text-blue-400' },
                        { label: 'Avg Rating', value: creators.length > 0 ? (creators.filter(c => c.avgRating > 0).reduce((a, c) => a + c.avgRating, 0) / (creators.filter(c => c.avgRating > 0).length || 1)).toFixed(1) + '★' : '0★', icon: Star, color: 'text-yellow-400' },
                    ].map(({ label, value, icon: Icon, color }) => (
                        <Card key={label} className="bg-charcoal border-white/5 p-5">
                            <Icon size={18} className={`${color} mb-2`} />
                            <div className="text-2xl font-black italic">{value}</div>
                            <div className="text-[9px] font-black uppercase tracking-widest text-muted-foreground mt-1">{label}</div>
                        </Card>
                    ))}
                </div>

                {/* Filters */}
                <div className="flex flex-col sm:flex-row gap-4">
                    <div className="relative flex-1">
                        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                        <input
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Search creators..."
                            className="w-full bg-charcoal border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm outline-none focus:border-primary/50 transition-all italic placeholder:italic placeholder:text-muted-foreground/50"
                        />
                    </div>
                    <div className="flex items-center gap-2 bg-charcoal border border-white/10 rounded-xl px-2">
                        {(['All', 'Active', 'In Talks', 'Past', 'Prospect'] as const).map(f => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={clsx('px-3 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all', filter === f ? 'bg-primary text-secondary' : 'text-muted-foreground hover:text-white')}
                            >
                                {f}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Creator Table */}
                <Card className="bg-charcoal border-white/5 overflow-hidden">
                    {isLoading ? (
                        <div className="p-12 text-center text-muted-foreground italic">Loading creator records...</div>
                    ) : (
                        <div className="divide-y divide-white/5">
                            {filtered.map(creator => (
                                <div
                                    key={creator.id}
                                    className="p-5 flex flex-col md:flex-row md:items-center gap-4 hover:bg-primary/5 transition-colors group cursor-pointer"
                                    onClick={() => setSelectedCreator(creator === selectedCreator ? null : creator)}
                                >
                                    <div className="flex items-center gap-4 flex-1 min-w-0">
                                        <div className="w-12 h-12 rounded-xl bg-background border border-white/10 overflow-hidden shrink-0">
                                            <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${creator.id}`} alt="" />
                                        </div>
                                        <div className="min-w-0">
                                            <h4 className="font-black italic text-sm uppercase group-hover:text-primary transition-colors truncate">{creator.name}</h4>
                                            <p className="text-[10px] text-muted-foreground font-medium italic">{creator.handle} · {creator.niche} · {creator.followers} followers</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-6 flex-wrap">
                                        <span className={clsx('text-[9px] font-black uppercase tracking-widest px-2.5 py-1.5 rounded-full', STATUS_STYLE[creator.status])}>
                                            {creator.status}
                                        </span>
                                        <div className="text-right hidden md:block">
                                            <div className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Total Spend</div>
                                            <div className="text-sm font-black italic text-primary">{creator.totalSpend > 0 ? `$${creator.totalSpend.toLocaleString()}` : '—'}</div>
                                        </div>
                                        <div className="text-right hidden md:block">
                                            <div className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Rating</div>
                                            <div className="text-sm font-black italic">{creator.avgRating > 0 ? `${creator.avgRating}★` : '—'}</div>
                                        </div>
                                        <div className="text-right hidden lg:block">
                                            <div className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Last Contact</div>
                                            <div className="text-xs font-medium text-muted-foreground italic">{creator.lastContact}</div>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="text-muted-foreground hover:text-primary shrink-0"
                                            onClick={e => { e.stopPropagation(); setNoteCreator(creator); }}
                                        >
                                            <MessageSquare size={16} />
                                        </Button>
                                        <ChevronRight size={16} className="text-muted-foreground group-hover:text-primary transition-colors" />
                                    </div>
                                </div>
                            ))}
                            {filtered.length === 0 && (
                                <div className="p-12 text-center text-muted-foreground italic">No creators found matching your criteria.</div>
                            )}
                        </div>
                    )}
                </Card>
            </div>

            {noteCreator && <NoteModal
                creator={noteCreator}
                onClose={() => setNoteCreator(null)}
                onSave={async (id, note) => {
                    try {
                        await businessService.updateCrmCreator(String(id), { notes: note });
                        setCreators(creators.map(c => c.id === id ? { ...c, notes: note, lastContact: new Date().toLocaleDateString() } : c));
                    } catch (err) {
                        console.error('Failed to save CRM note', err);
                    }
                }}
            />}
        </DashboardLayout>
    );
}
