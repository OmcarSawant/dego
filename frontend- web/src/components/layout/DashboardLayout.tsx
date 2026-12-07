"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
    LayoutDashboard,
    Briefcase,
    Users,
    MessageSquare,
    Wallet,
    BarChart3,
    Settings,
    Bell,
    Menu,
    X,
    LogOut,
    ShieldCheck,
    BadgeCheck,
    Receipt,
    GitBranch,
    Lock,
    Shield,
    HelpCircle
} from 'lucide-react';
import NotificationCenter from './NotificationCenter';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import NotificationDrawer from './NotificationDrawer';
import MobileBottomNav from './MobileBottomNav';
import CommandPalette from './CommandPalette';
import OnboardingWalkthrough from '../onboarding/Walkthrough';

import { useAuthStore } from '@/store/authStore';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface SidebarItemProps {
    href: string;
    icon: React.ElementType;
    label: string;
    active?: boolean;
}

const SidebarItem = ({ href, icon: Icon, label, active }: SidebarItemProps) => (
    <Link
        href={href}
        className={cn(
            "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group",
            active
                ? "bg-primary text-primary-foreground shadow-[0_0_20px_rgba(212,255,0,0.2)]"
                : "text-muted-foreground hover:bg-forest/20 hover:text-primary"
        )}
    >
        <Icon size={20} className={cn("transition-transform duration-200", !active && "group-hover:scale-110")} />
        <span className="font-medium">{label}</span>
    </Link>
);

export default function DashboardLayout({
    children,
    role = 'creator'
}: {
    children: React.ReactNode;
    role?: 'creator' | 'business';
}) {
    const pathname = usePathname();
    const router = useRouter();
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const logout = useAuthStore((state) => state.logout);

    const handleLogout = () => {
        logout();
        router.push('/auth/login');
    };

    const creatorItems = [
        // ... (rest of items)
        { href: '/creator', icon: LayoutDashboard, label: 'Overview' },
        { href: '/creator/deals', icon: Briefcase, label: 'Find Deals' },
        { href: '/creator/deals/contracts', icon: ShieldCheck, label: 'Contracts' },
        { href: '/creator/ongoing', icon: BarChart3, label: 'Ongoing' },
        { href: '/creator/messages', icon: MessageSquare, label: 'Messages' },
        { href: '/creator/wallet', icon: Wallet, label: 'Wallet' },
        { href: '/creator/profile', icon: Users, label: 'Profile' },
        { href: '/creator/settings/verification', icon: BadgeCheck, label: 'Identity' },
        { href: '/creator/settings/security', icon: Lock, label: 'Security' },
    ];

    const businessItems = [
        { href: '/business', icon: LayoutDashboard, label: 'Campaigns' },
        { href: '/business/creators', icon: Users, label: 'Browse Creators' },
        { href: '/business/workflows', icon: GitBranch, label: 'Workflows' },
        { href: '/business/settings/team', icon: Shield, label: 'Team' },
        { href: '/business/analytics/invoices', icon: Receipt, label: 'Billing' },
        { href: '/business/messages', icon: MessageSquare, label: 'Messages' },
        { href: '/business/analytics', icon: BarChart3, label: 'Analytics' },
        { href: '/business/profile', icon: Settings, label: 'Company' },
        { href: '/business/settings/verification', icon: BadgeCheck, label: 'Verification' },
        { href: '/business/settings/security', icon: Lock, label: 'Security' },
        { href: '/help', icon: HelpCircle, label: 'Support' },
    ];

    const menuItems = role === 'creator' ? creatorItems : businessItems;

    return (
        <div className="flex h-screen bg-background text-foreground overflow-hidden">
            {/* Sidebar Desktop */}
            <aside className="hidden md:flex flex-col w-64 bg-card border-r border-border p-6">
                <div className="flex items-center gap-2 mb-10 px-2">
                    <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center">
                        <span className="text-primary-foreground font-bold italic">D</span>
                    </div>
                    <span className="text-2xl font-bold tracking-tight">DEGO</span>
                </div>

                <nav className="flex-1 space-y-2 overflow-y-auto pr-2 custom-scrollbar">
                    {menuItems.map((item) => (
                        <SidebarItem
                            key={item.href}
                            {...item}
                            active={pathname === item.href}
                        />
                    ))}
                </nav>

                <div className="pt-6 border-t border-border mt-auto">
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 px-4 py-3 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors w-full"
                    >
                        <LogOut size={20} />
                        <span className="font-medium">Logout</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col overflow-hidden relative">
                {/* Topbar */}
                <header className="h-16 border-b border-border bg-card/50 backdrop-blur-md flex items-center justify-between px-6 z-20">
                    <button
                        className="md:hidden p-2 text-muted-foreground hover:text-primary transition-colors"
                        onClick={() => setIsSidebarOpen(true)}
                    >
                        <Menu size={24} />
                    </button>

                    <div className="hidden md:flex items-center gap-2 text-sm text-muted-foreground">
                        <span className="capitalize">{role}</span> Dashboard
                    </div>

                    <div className="flex items-center gap-4">
                        {/* Role Switcher */}
                        <div className="hidden sm:flex items-center bg-background/50 border border-border rounded-xl p-1 shrink-0">
                            <Link
                                href="/creator"
                                className={cn(
                                    "px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                                    role === 'creator' ? "bg-primary text-secondary" : "text-muted-foreground hover:text-white"
                                )}
                            >
                                Creator
                            </Link>
                            <Link
                                href="/business"
                                className={cn(
                                    "px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                                    role === 'business' ? "bg-primary text-secondary" : "text-muted-foreground hover:text-white"
                                )}
                            >
                                Business
                            </Link>
                        </div>

                        <NotificationCenter />
                        <Link href={role === 'creator' ? "/creator/profile" : "/business/profile"} className="w-8 h-8 rounded-full bg-secondary border border-border overflow-hidden cursor-pointer hover:border-primary transition-colors block">
                            <img
                                src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${useAuthStore.getState().user?.id || 'User'}`}
                                alt="Avatar"
                                className="w-full h-full object-cover"
                            />
                        </Link>
                    </div>
                </header>

                {/* Page Content */}
                <section className="flex-1 overflow-y-auto p-4 md:p-8 bg-[#0f0f0f] pb-24 md:pb-8">
                    <div className="max-w-7xl mx-auto h-full">
                        {children}
                    </div>
                </section>

                {/* Mobile Navigation */}
                <MobileBottomNav role={role} />

                {/* Command Palette Search */}
                <CommandPalette />

                {/* Initial Onboarding */}
                <OnboardingWalkthrough />
            </main>

            {/* Notification Drawer */}
            <NotificationDrawer
                isOpen={isNotificationsOpen}
                onClose={() => setIsNotificationsOpen(false)}
            />

            {/* Mobile Sidebar Overlay */}
            {isSidebarOpen && (
                <div className="fixed inset-0 z-50 md:hidden">
                    <div
                        className="absolute inset-0 bg-background/80 backdrop-blur-sm"
                        onClick={() => setIsSidebarOpen(false)}
                    />
                    <aside className="absolute left-0 top-0 bottom-0 w-72 bg-card border-r border-border p-6 animate-in slide-in-from-left duration-300 flex flex-col">
                        <div className="flex items-center justify-between mb-10 px-2">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center">
                                    <span className="text-primary-foreground font-bold italic">D</span>
                                </div>
                                <span className="text-2xl font-bold tracking-tight">DEGO</span>
                            </div>
                            <button
                                onClick={() => setIsSidebarOpen(false)}
                                className="p-2 text-muted-foreground"
                            >
                                <X size={24} />
                            </button>
                        </div>
                        <nav className="flex-1 space-y-2 overflow-y-auto pr-2 custom-scrollbar">
                            {menuItems.map((item) => (
                                <SidebarItem
                                    key={item.href}
                                    {...item}
                                    active={pathname === item.href}
                                />
                            ))}
                        </nav>
                        <div className="pt-6 border-t border-border mt-auto">
                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-3 px-4 py-3 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors w-full"
                            >
                                <LogOut size={20} />
                                <span className="font-medium">Logout</span>
                            </button>
                        </div>
                    </aside>
                </div>
            )}
        </div>
    );
}
