"use client";

import React, { useState, useEffect, useRef } from 'react';
import {
    Bell,
    MessageSquare,
    FileText,
    CreditCard,
    Check,
    MoreHorizontal,
    ChevronRight,
    Zap
} from 'lucide-react';
import { notificationService, Notification } from '@/lib/services/notificationService';
import { clsx } from 'clsx';
import Link from 'next/link';

export default function NotificationCenter() {
    const [isOpen, setIsOpen] = useState(false);
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const unsubscribe = notificationService.subscribe((data) => {
            setNotifications(data);
            setUnreadCount(notificationService.getUnreadCount());
        });

        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            unsubscribe();
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const getTypeIcon = (type: Notification['type']) => {
        switch (type) {
            case 'message': return <MessageSquare size={16} className="text-blue-400" />;
            case 'deal': return <FileText size={16} className="text-primary" />;
            case 'payment': return <CreditCard size={16} className="text-green-400" />;
            case 'system': return <Zap size={16} className="text-yellow-400" />;
            default: return <Bell size={16} />;
        }
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={clsx(
                    "relative p-2.5 rounded-xl transition-all duration-300 group",
                    isOpen ? "bg-primary text-secondary" : "hover:bg-primary/10 text-muted-foreground hover:text-primary"
                )}
            >
                <Bell size={20} className={clsx(isOpen && "animate-none")} />
                {unreadCount > 0 && (
                    <span className={clsx(
                        "absolute top-2 right-2 w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-black border-2 border-background",
                        isOpen ? "bg-secondary text-primary" : "bg-primary text-secondary"
                    )}>
                        {unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-4 w-96 bg-charcoal border border-white/10 rounded-3xl shadow-[0_32px_120px_rgba(0,0,0,0.8)] overflow-hidden z-[100] animate-in slide-in-from-top-4 duration-500">
                    <div className="p-6 border-b border-white/5 flex items-center justify-between bg-charcoal/50 backdrop-blur-md">
                        <div>
                            <h3 className="text-lg font-bold italic uppercase tracking-tight">Notifications</h3>
                            <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mt-1">Platform Activity</p>
                        </div>
                        <button
                            onClick={() => notificationService.markAllAsRead()}
                            className="text-[10px] font-black uppercase tracking-widest text-primary hover:underline"
                        >
                            Clear All
                        </button>
                    </div>

                    <div className="max-h-[400px] overflow-y-auto">
                        {notifications.length > 0 ? (
                            <div className="divide-y divide-white/5">
                                {notifications.map((notif) => (
                                    <Link
                                        key={notif.id}
                                        href={notif.link || '#'}
                                        onClick={() => {
                                            notificationService.markAsRead(notif.id);
                                            setIsOpen(false);
                                        }}
                                        className={clsx(
                                            "flex gap-4 p-5 transition-colors group relative",
                                            notif.isRead ? "bg-transparent" : "bg-primary/5"
                                        )}
                                    >
                                        {!notif.isRead && (
                                            <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary" />
                                        )}
                                        <div className={clsx(
                                            "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border border-white/10",
                                            notif.isRead ? "bg-white/5" : "bg-primary/10"
                                        )}>
                                            {getTypeIcon(notif.type)}
                                        </div>
                                        <div className="flex-1 space-y-1">
                                            <div className="flex items-center justify-between">
                                                <h4 className={clsx(
                                                    "text-sm font-bold truncate pr-4",
                                                    notif.isRead ? "text-muted-foreground" : "text-white"
                                                )}>
                                                    {notif.title}
                                                </h4>
                                                <span className="text-[9px] text-muted-foreground font-medium shrink-0 italic">
                                                    {notif.timestamp}
                                                </span>
                                            </div>
                                            <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed italic">
                                                {notif.description}
                                            </p>
                                        </div>
                                        <div className="self-center opacity-0 group-hover:opacity-100 transition-opacity">
                                            <ChevronRight size={16} className="text-primary" />
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        ) : (
                            <div className="py-20 text-center space-y-4">
                                <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto">
                                    <Bell size={32} className="text-muted-foreground opacity-20" />
                                </div>
                                <p className="text-sm text-muted-foreground italic">No new activity to report.</p>
                            </div>
                        )}
                    </div>

                    <div className="p-4 border-t border-white/5 bg-charcoal/30">
                        <Link
                            href="/notifications"
                            onClick={() => setIsOpen(false)}
                            className="flex items-center justify-center w-full py-3 bg-white/5 rounded-xl text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-primary hover:bg-white/10 transition-all gap-2"
                        >
                            See All Activity <MoreHorizontal size={14} />
                        </Link>
                    </div>
                </div>
            )}
        </div>
    );
}
