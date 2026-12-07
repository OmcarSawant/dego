"use client";

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { creatorService, Deal } from '@/lib/services/creatorService';
import { Briefcase, TrendingUp, DollarSign, Users, ArrowRight, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/Skeleton';

import { useAuthStore } from '@/store/authStore';

export default function CreatorDashboard() {
    const [deals, setDeals] = useState<Deal[]>([]);
    const [stats, setStats] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const user = useAuthStore((state) => state.user);

    useEffect(() => {
        async function fetchData() {
            try {
                const [dealsData, statsData] = await Promise.all([
                    creatorService.getAvailableDeals(),
                    creatorService.getStats()
                ]);
                setDeals(dealsData);
                setStats(statsData);
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            } finally {
                setIsLoading(false);
            }
        }
        fetchData();
    }, []);

    const StatCard = ({ title, value, icon: Icon, trend }: any) => (
        <Card className="relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <Icon size={48} className="text-primary" />
            </div>
            <CardHeader className="pb-2">
                <CardDescription>{title}</CardDescription>
                <CardTitle className="text-3xl font-bold">{value}</CardTitle>
            </CardHeader>
            <CardContent>
                {trend ? (
                    <div className="text-xs text-primary flex items-center gap-1 font-medium">
                        <TrendingUp size={12} />
                        {trend} vs last month
                    </div>
                ) : (
                    <div className="text-xs text-muted-foreground italic">
                        No trend data available
                    </div>
                )}
            </CardContent>
        </Card>
    );

    return (
        <DashboardLayout role="creator">
            <div className="space-y-8">
                {/* Welcome Section */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Welcome back, {user?.name || user?.email?.split('@')[0] || 'Member'}!
                        </h1>
                        <p className="text-muted-foreground mt-1">Here&apos;s what&apos;s happening with your sponsorship deals.</p>
                    </div>
                    <Link href="/creator/profile">
                        <Button className="w-fit">
                            Complete Profile <ArrowRight size={18} />
                        </Button>
                    </Link>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatCard
                        title="Active Deals"
                        value={stats?.activeDeals || '0'}
                        icon={Briefcase}
                        trend={stats?.activeDealsTrend}
                    />
                    <StatCard
                        title="Pending Offers"
                        value={stats?.pendingDeals || '0'}
                        icon={Users}
                        trend={stats?.pendingDealsTrend}
                    />
                    <StatCard
                        title="Total Earnings"
                        value={`$${stats?.totalEarnings.toLocaleString() || '0'}`}
                        icon={DollarSign}
                        trend={stats?.earningsTrend}
                    />
                    <StatCard
                        title="Avg. Engagement"
                        value={stats?.engagementRate || '0%'}
                        icon={TrendingUp}
                        trend={stats?.engagementTrend}
                    />
                </div>

                {/* Available Deals Section */}
                <div className="space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-bold tracking-tight">Featured Opportunities</h2>
                        <Link href="/creator/deals">
                            <Button variant="ghost" className="text-primary hover:text-primary-foreground">
                                View All <ArrowRight size={16} />
                            </Button>
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {isLoading ? (
                            Array(4).fill(0).map((_, i) => (
                                <Skeleton key={i} className="h-48 rounded-xl" />
                            ))
                        ) : (
                            deals.map((deal) => (
                                <Card key={deal.id} className="hover:border-primary/50 hover:shadow-[0_0_20px_rgba(212,255,0,0.05)] transition-all group">
                                    <CardHeader className="flex-row items-start justify-between space-y-0">
                                        <div>
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className="px-2 py-0.5 rounded-full bg-forest/30 text-primary text-[10px] font-bold uppercase tracking-wider">
                                                    {deal.category}
                                                </span>
                                                <span className="text-xs text-muted-foreground">Deadline: {deal.deadline}</span>
                                            </div>
                                            <CardTitle className="text-xl mb-1 group-hover:text-primary transition-colors">
                                                {deal.title}
                                            </CardTitle>
                                            <CardDescription className="text-muted-foreground line-clamp-1">
                                                {deal.businessName} • {deal.description}
                                            </CardDescription>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm text-muted-foreground italic mb-1">Budget</p>
                                            <p className="text-2xl font-bold text-primary">${deal.budget?.toLocaleString() || '0'}</p>
                                        </div>
                                        <Link href={`/creator/deals`}>
                                            <Button variant="outline" size="sm" className="gap-2">
                                                Apply Now <ExternalLink size={14} />
                                            </Button>
                                        </Link>
                                    </CardContent>
                                </Card>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
