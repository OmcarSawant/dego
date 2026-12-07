"use client";

import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
    Upload,
    Image as ImageIcon,
    Video,
    FileText,
    Search,
    MoreVertical,
    Layers,
    CheckCircle2,
    Lock,
    Download
} from 'lucide-react';
import { clsx } from 'clsx';

export default function MediaLibraryPage() {
    const [filter, setFilter] = useState('all');

    const assets = [
        { id: 1, name: 'Nike_Campaign_Draft_v1.mp4', type: 'video', size: '45MB', date: '2h ago', associated: 'Nike Summer', status: 'Draft' },
        { id: 2, name: 'Portfolio_Photo_Studio.jpg', type: 'image', size: '12MB', date: '1d ago', associated: 'Global', status: 'Public' },
        { id: 3, name: 'Sony_Brand_Asset_Logo.svg', type: 'image', size: '2MB', date: '3d ago', associated: 'Sony PR', status: 'Brand' },
        { id: 4, name: 'Proposal_Draft_Elite.pdf', type: 'file', size: '5MB', date: '1w ago', associated: 'None', status: 'Private' },
    ];

    return (
        <DashboardLayout role="creator">
            <div className="space-y-8 pb-12">
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <h1 className="text-4xl font-black italic tracking-tight uppercase">Media <span className="text-primary">Library</span></h1>
                        <p className="text-muted-foreground">Manage your content drafts, brand assets, and creative portfolio.</p>
                    </div>
                    <Button className="h-14 px-8 gap-2 shadow-xl shadow-primary/20 italic font-black uppercase tracking-widest">
                        <Upload size={20} /> Upload Asset
                    </Button>
                </div>

                {/* Toolbar */}
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-card p-4 rounded-2xl border border-border">
                    <div className="flex items-center gap-2 p-1 bg-background rounded-xl border border-border">
                        {['all', 'videos', 'images', 'documents'].map(t => (
                            <button
                                key={t}
                                onClick={() => setFilter(t)}
                                className={clsx(
                                    "px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                                    filter === t ? "bg-primary text-secondary shadow-lg" : "text-muted-foreground hover:text-white"
                                )}
                            >
                                {t}
                            </button>
                        ))}
                    </div>
                    <div className="relative w-full md:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                        <input
                            placeholder="Search assets..."
                            className="w-full bg-background border border-border rounded-xl py-2 pl-10 pr-4 text-xs outline-none focus:border-primary transition-all"
                        />
                    </div>
                </div>

                {/* Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {assets.map(asset => (
                        <Card key={asset.id} className="group hover:border-primary/50 transition-all bg-charcoal/50 border-forest/10 overflow-hidden">
                            <div className="aspect-video bg-background flex items-center justify-center relative overflow-hidden">
                                {asset.type === 'video' && <Video size={48} className="text-primary opacity-20 group-hover:scale-110 transition-transform" />}
                                {asset.type === 'image' && <ImageIcon size={48} className="text-blue-400 opacity-20 group-hover:scale-110 transition-transform" />}
                                {asset.type === 'file' && <FileText size={48} className="text-white opacity-20 group-hover:scale-110 transition-transform" />}

                                <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />

                                <div className="absolute top-3 left-3">
                                    <span className={clsx(
                                        "px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-widest flex items-center gap-1",
                                        asset.status === 'Draft' ? "bg-yellow-400/20 text-yellow-400" :
                                            asset.status === 'Public' ? "bg-primary/20 text-primary" :
                                                "bg-white/10 text-white"
                                    )}>
                                        {asset.status === 'Private' && <Lock size={8} />}
                                        {asset.status}
                                    </span>
                                </div>

                                <button className="absolute bottom-3 right-3 p-2 bg-background/80 backdrop-blur rounded-lg opacity-0 group-hover:opacity-100 transition-all hover:bg-primary hover:text-secondary">
                                    <Download size={16} />
                                </button>
                            </div>
                            <CardContent className="p-4 space-y-3">
                                <div className="flex items-start justify-between">
                                    <div className="min-w-0">
                                        <h4 className="font-bold text-sm truncate group-hover:text-primary transition-colors">{asset.name}</h4>
                                        <p className="text-[10px] text-muted-foreground">{asset.size} • {asset.date}</p>
                                    </div>
                                    <button className="text-muted-foreground hover:text-white"><MoreVertical size={16} /></button>
                                </div>

                                {asset.associated !== 'None' && (
                                    <div className="pt-3 border-t border-white/5 flex items-center gap-2">
                                        <Layers size={12} className="text-primary" />
                                        <span className="text-[10px] font-bold text-primary truncate italic">{asset.associated}</span>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </DashboardLayout>
    );
}
