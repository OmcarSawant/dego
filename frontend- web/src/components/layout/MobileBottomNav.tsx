"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, MessageSquare, Briefcase, Wallet, Users } from 'lucide-react';
import { clsx } from 'clsx';

export default function MobileBottomNav({ role }: { role: 'creator' | 'business' }) {
    const pathname = usePathname();

    const creatorItems = [
        { href: '/creator', icon: LayoutDashboard, label: 'Home' },
        { href: '/creator/deals', icon: Briefcase, label: 'Deals' },
        { href: '/creator/messages', icon: MessageSquare, label: 'Chat' },
        { href: '/creator/wallet', icon: Wallet, label: 'Wallet' },
    ];

    const businessItems = [
        { href: '/business', icon: LayoutDashboard, label: 'Camp' },
        { href: '/business/creators', icon: Users, label: 'Find' },
        { href: '/business/messages', icon: MessageSquare, label: 'Chat' },
        { href: '/business/analytics', icon: Wallet, label: 'Stats' },
    ];

    const items = role === 'creator' ? creatorItems : businessItems;

    return (
        <nav className="md:hidden fixed bottom-6 left-6 right-6 z-50">
            <div className="bg-card/80 backdrop-blur-xl border border-white/10 rounded-2xl h-16 flex items-center justify-around px-4 shadow-[0_20px_40px_rgba(0,0,0,0.5)]">
                {items.map((item) => {
                    const isActive = pathname === item.href;
                    const Icon = item.icon;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={clsx(
                                "flex flex-col items-center justify-center gap-1 transition-all duration-300",
                                isActive ? "text-primary scale-110" : "text-muted-foreground hover:text-white"
                            )}
                        >
                            <Icon size={20} className={isActive ? "drop-shadow-[0_0_8px_rgba(212,255,0,0.8)]" : ""} />
                            <span className="text-[10px] font-bold uppercase tracking-widest">{item.label}</span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
