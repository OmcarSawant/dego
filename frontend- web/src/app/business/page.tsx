"use client";

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { businessService, Campaign } from '@/lib/services/businessService';
import { Plus, Users, BarChart2, DollarSign, Calendar, ArrowUpRight } from 'lucide-react';
import { clsx } from 'clsx';
import { Skeleton } from '@/components/ui/Skeleton';
import Link from 'next/link';

import { useAuthStore } from '@/store/authStore';

export default function BusinessDashboard() {
    const [campaigns, setCampaigns] = useState<Campaign[]>([]);
    const [stats, setStats] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const user = useAuthStore((state) => state.user);

    useEffect(() => {
        async function fetchData() {
            try {
                const [campaignsData, statsData] = await Promise.all([
                    businessService.getCampaigns(),
                    businessService.getStats()
                ]);
                setCampaigns(campaignsData);
                setStats(statsData);
            } catch (error) {
                console.error('Error fetching business dashboard data:', error);
            } finally {
                setIsLoading(false);
            }
        }
        fetchData();
    }, []);

    const StatCard = ({ title, value, icon: Icon, subtext }: any) => (
        <Card className="hover:border-primary/30 transition-colors">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardDescription className="text-xs font-medium uppercase tracking-wider">{title}</CardDescription>
                <Icon size={18} className="text-primary" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{value}</div>
                {subtext && <p className="text-xs text-muted-foreground mt-1">{subtext}</p>}
            </CardContent>
        </Card>
    );

    return (
        <DashboardLayout role="business">
            <div className="space-y-8">
                {/* Header Section */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-white">
                            Welcome back, {user?.name || user?.email?.split('@')[0] || 'Brand'}!
                        </h1>
                        <p className="text-muted-foreground mt-1">Manage your campaigns and monitor performance.</p>
                    </div>
                    <Link href="/business/create">
                        <Button className="gap-2">
                            <Plus size={20} /> Create Campaign
                        </Button>
                    </Link>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatCard
                        title="Active Campaigns"
                        value={stats?.activeCampaigns || '0'}
                        icon={BarChart2}
                    />
                    <StatCard
                        title="Total Budget Spent"
                        value={`$${stats?.totalSpent?.toLocaleString() || '0'}`}
                        icon={DollarSign}
                    />
                    <StatCard
                        title="Connected Creators"
                        value={stats?.totalCreators || '0'}
                        icon={Users}
                    />
                    <StatCard
                        title="Avg. Campaign ROI"
                        value={stats?.avgROI || 'N/A'}
                        icon={ArrowUpRight}
                    />
                </div>

                {/* Active Campaigns List */}
                <div className="space-y-6">
                    <h2 className="text-2xl font-bold tracking-tight">Your Campaigns</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {isLoading ? (
                            Array(3).fill(0).map((_, i) => (
                                <Skeleton key={i} className="h-64 rounded-xl" />
                            ))
                        ) : (
                            campaigns.map((campaign) => (
                                <Card key={campaign.id} className="group hover:border-primary/50 transition-all flex flex-col h-full bg-charcoal border-forest/30">
                                    <CardHeader>
                                        <div className="flex items-center justify-between mb-2">
                                            <span className={clsx(
                                                "px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest",
                                                (campaign.status === 'active' || campaign.status === 'live') ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"
                                            )}>
                                                {campaign.status}
                                            </span>
                                            <div className="flex items-center gap-1 text-muted-foreground">
                                                <Users size={14} />
                                                <span className="text-xs">{campaign.applicants} applicants</span>
                                            </div>
                                        </div>
                                        <CardTitle className="group-hover:text-primary transition-colors line-clamp-1">{campaign.title}</CardTitle>
                                        <CardDescription className="line-clamp-2">{campaign.description}</CardDescription>
                                    </CardHeader>
                                    <CardContent className="mt-auto space-y-4">
                                        <div className="flex items-center justify-between text-sm">
                                            <div className="flex items-center gap-2 text-muted-foreground">
                                                <Calendar size={14} />
                                                <span>Ends {campaign.deadline}</span>
                                            </div>
                                            <div className="font-bold text-white">
                                                ${campaign.budget?.toLocaleString() || '0'}
                                            </div>
                                        </div>
                                        <Link href={`/business/campaigns/${campaign.id}`} className="block w-full">
                                            <Button variant="secondary" className="w-full">Manage Campaign</Button>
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
