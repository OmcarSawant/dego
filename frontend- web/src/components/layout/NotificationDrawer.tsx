"use client";

import React from 'react';
import { Button } from '@/components/ui/Button';
import { X, Bell, MessageSquare, Briefcase, DollarSign, Clock, CheckCircle2 } from 'lucide-react';
import { clsx } from 'clsx';
import { notificationService, Notification } from '@/lib/services/notificationService';

interface NotificationDrawerProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function NotificationDrawer({ isOpen, onClose }: NotificationDrawerProps) {
    const [notifications, setNotifications] = React.useState<Notification[]>([]);

    React.useEffect(() => {
        const unsubscribe = notificationService.subscribe((data) => {
            setNotifications(data);
        });
        return () => unsubscribe();
    }, []);

    const IconMap = {
        message: MessageSquare,
        deal: Briefcase,
        payment: DollarSign,
        system: Bell
    };

    const ColorMap = {
        message: 'text-blue-400 bg-blue-400/10',
        deal: 'text-primary bg-primary/10',
        payment: 'text-green-400 bg-green-400/10',
        system: 'text-muted-foreground bg-muted-foreground/10'
    };

    return (
        <>
            {/* Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-background/80 backdrop-blur-sm z-[60] animate-in fade-in duration-300"
                    onClick={onClose}
                />
            )}

            {/* Drawer */}
            <aside className={clsx(
                "fixed right-0 top-0 bottom-0 w-full max-w-sm bg-card border-l border-border z-[70] shadow-2xl transition-transform duration-500 ease-in-out flex flex-col",
                isOpen ? "translate-x-0" : "translate-x-full"
            )}>
                {/* Header */}
                <div className="h-20 flex items-center justify-between px-6 border-b border-border bg-charcoal/50 backdrop-blur-md">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center text-primary">
                            <Bell size={20} />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold">Notifications</h2>
                            <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-widest">Your platform activity</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 text-muted-foreground hover:text-primary transition-colors">
                        <X size={24} />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto">
                    <div className="p-4 space-y-2">
                        <div className="flex items-center justify-between px-2 mb-4">
                            <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Recent</span>
                            <button
                                onClick={() => notificationService.markAllAsRead()}
                                className="text-[10px] font-bold text-primary uppercase tracking-widest hover:underline"
                            >
                                Mark all read
                            </button>
                        </div>

                        {notifications.map((n) => {
                            const Icon = IconMap[n.type];
                            return (
                                <div
                                    key={n.id}
                                    onClick={() => {
                                        notificationService.markAsRead(n.id);
                                        if (n.link) {
                                            // Optional: handle navigation if link exists
                                        }
                                    }}
                                    className={clsx(
                                        "p-4 rounded-xl border border-transparent transition-all cursor-pointer group hover:bg-forest/5 hover:border-forest/20 relative",
                                        !n.isRead && "bg-primary/5 border-primary/10"
                                    )}
                                >
                                    {!n.isRead && (
                                        <div className="absolute top-5 right-5 w-1.5 h-1.5 bg-primary rounded-full shadow-[0_0_8px_rgba(212,255,0,0.8)]" />
                                    )}
                                    <div className="flex gap-4">
                                        <div className={clsx(
                                            "w-10 h-10 rounded-lg flex items-center justify-center shrink-0",
                                            ColorMap[n.type]
                                        )}>
                                            <Icon size={18} />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h4 className="font-bold text-sm mb-1 group-hover:text-primary transition-colors">{n.title}</h4>
                                            <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed mb-2">{n.description}</p>
                                            <div className="flex items-center gap-2">
                                                <Clock size={10} className="text-muted-foreground" />
                                                <span className="text-[9px] font-medium text-muted-foreground lowercase">{n.timestamp}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                        {notifications.length === 0 && (
                            <div className="text-center py-10">
                                <p className="text-sm text-muted-foreground italic">No notifications yet.</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-border bg-charcoal/30">
                    <Button variant="outline" className="w-full text-xs font-black uppercase tracking-widest h-12">
                        Notification Settings
                    </Button>
                </div>
            </aside>
        </>
    );
}
