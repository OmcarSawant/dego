"use client";

import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardContent } from '@/components/ui/Card';
import {
    Bell,
    MessageSquare,
    FileText,
    CreditCard,
    Zap,
    CheckCircle2,
    Trash2,
    Calendar,
    Filter,
    Search
} from 'lucide-react';
import { notificationService, Notification } from '@/lib/services/notificationService';
import { clsx } from 'clsx';
import Link from 'next/link';

export default function NotificationsPage() {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [filter, setFilter] = useState<'all' | 'unread'>('all');

    useEffect(() => {
        const unsubscribe = notificationService.subscribe((data) => {
            setNotifications(data);
        });
        return () => unsubscribe();
    }, []);

    const filteredNotifications = filter === 'all'
        ? notifications
        : notifications.filter(n => !n.isRead);

    const getTypeIcon = (type: Notification['type']) => {
        switch (type) {
            case 'message': return <MessageSquare size={18} className="text-blue-400" />;
            case 'deal': return <FileText size={18} className="text-primary" />;
            case 'payment': return <CreditCard size={18} className="text-green-400" />;
            case 'system': return <Zap size={18} className="text-yellow-400" />;
            default: return <Bell size={18} />;
        }
    };

    return (
        <DashboardLayout role="business">
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <h1 className="text-4xl font-black italic uppercase tracking-tight">Notification <span className="text-primary underline">Center</span></h1>
                        <p className="text-muted-foreground mt-2 font-medium">Manage your platform activity and real-time updates.</p>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => notificationService.markAllAsRead()}
                            className="h-12 px-6 rounded-xl border border-white/10 hover:border-primary/50 text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2 bg-charcoal/50"
                        >
                            <CheckCircle2 size={16} className="text-primary" /> Mark All Read
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    {/* Sidebar Filters */}
                    <div className="space-y-6">
                        <Card className="bg-charcoal border-white/5 p-6">
                            <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-4">Filters</h3>
                            <div className="space-y-2">
                                <button
                                    onClick={() => setFilter('all')}
                                    className={clsx(
                                        "w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition-all",
                                        filter === 'all' ? "bg-primary text-secondary" : "hover:bg-white/5 text-muted-foreground"
                                    )}
                                >
                                    <span>All Activity</span>
                                    <span className="opacity-50">{notifications.length}</span>
                                </button>
                                <button
                                    onClick={() => setFilter('unread')}
                                    className={clsx(
                                        "w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition-all",
                                        filter === 'unread' ? "bg-primary text-secondary" : "hover:bg-white/5 text-muted-foreground"
                                    )}
                                >
                                    <span>Unread Only</span>
                                    <span className="opacity-50">{notifications.filter(n => !n.isRead).length}</span>
                                </button>
                            </div>
                        </Card>

                        <Card className="bg-primary/5 border-primary/20 p-6 space-y-4">
                            <h3 className="text-[10px] font-black uppercase tracking-widest text-primary italic flex items-center gap-2">
                                <Zap size={14} fill="currentColor" /> Pro Tip
                            </h3>
                            <p className="text-xs text-white/70 italic leading-relaxed">
                                Keep your notifications clear to maintain a high "Brand Responsiveness" rating on DEGO.
                            </p>
                        </Card>
                    </div>

                    {/* Notification List */}
                    <div className="lg:col-span-3 space-y-4">
                        <div className="relative mb-6">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                            <input
                                placeholder="Search notifications..."
                                className="w-full bg-charcoal border border-white/5 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-primary/30 transition-all font-medium italic text-sm"
                            />
                        </div>

                        {filteredNotifications.length > 0 ? (
                            <div className="space-y-4">
                                {filteredNotifications.map((notif) => (
                                    <Card
                                        key={notif.id}
                                        className={clsx(
                                            "border transition-all duration-300 group overflow-hidden",
                                            notif.isRead ? "bg-charcoal/30 border-white/5" : "bg-charcoal border-primary/30 shadow-[0_4px_20px_rgba(212,255,0,0.05)]"
                                        )}
                                    >
                                        <CardContent className="p-0">
                                            <Link
                                                href={notif.link || '#'}
                                                onClick={() => notificationService.markAsRead(notif.id)}
                                                className="flex flex-col md:flex-row md:items-center gap-6 p-6"
                                            >
                                                <div className={clsx(
                                                    "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border border-white/10",
                                                    notif.isRead ? "bg-white/5" : "bg-primary/10"
                                                )}>
                                                    {getTypeIcon(notif.type)}
                                                </div>

                                                <div className="flex-1 space-y-1">
                                                    <div className="flex items-center gap-3">
                                                        <h4 className={clsx(
                                                            "text-lg font-bold italic uppercase tracking-tight",
                                                            notif.isRead ? "text-muted-foreground" : "text-white"
                                                        )}>
                                                            {notif.title}
                                                        </h4>
                                                        {!notif.isRead && (
                                                            <span className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                                                        )}
                                                    </div>
                                                    <p className="text-sm text-muted-foreground font-medium italic">
                                                        {notif.description}
                                                    </p>
                                                </div>

                                                <div className="flex items-center gap-6 text-muted-foreground">
                                                    <div className="flex flex-col items-end gap-1">
                                                        <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest bg-white/5 px-3 py-1.5 rounded-lg border border-white/5">
                                                            <Calendar size={12} /> {notif.timestamp}
                                                        </div>
                                                    </div>
                                                    <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform text-primary" />
                                                </div>
                                            </Link>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        ) : (
                            <div className="py-24 text-center space-y-6 bg-charcoal/20 border border-white/5 rounded-3xl">
                                <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto border border-white/5">
                                    <Bell size={40} className="text-muted-foreground opacity-20" />
                                </div>
                                <div>
                                    <p className="text-xl font-bold italic uppercase">All Caught Up</p>
                                    <p className="text-sm text-muted-foreground mt-2">No notifications found for this filter.</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}

const ChevronRight = ({ size, className }: any) => (
    <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
    >
        <path d="m9 18 6-6-6-6" />
    </svg>
);
