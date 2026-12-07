"use client";

import React from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/Card';
import {
    ShieldAlert,
    Activity,
    DollarSign,
    Users,
    AlertTriangle,
    ArrowUpRight,
    BarChart3,
    Scale
} from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function AdminDashboard() {
    const stats = [
        { label: 'Total Value Locked', value: '$1.2M', icon: DollarSign, trend: '+15.2%', color: 'text-primary' },
        { label: 'Platform Revenue', value: '$45.8k', icon: Activity, trend: '+8.4%', color: 'text-blue-400' },
        { label: 'Active Disputes', value: '14', icon: AlertTriangle, trend: '-2', color: 'text-destructive' },
        { label: 'New Creators', value: '156', icon: Users, trend: '+12%', color: 'text-purple-400' },
    ];

    const recentDisputes = [
        { id: 'DSP-102', creator: 'Felix Athletics', brand: 'Nike', amount: '$4,000', status: 'Under Review', reason: 'Deliverable Quality' },
        { id: 'DSP-105', creator: 'Sarah G.', brand: 'Lulu', amount: '$1,200', status: 'Urgent', reason: 'Deadline Missed' },
    ];

    return (
        <DashboardLayout role="business"> {/* Using business layout as a base for admin */}
            <div className="space-y-8 pb-12">
                <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2 text-primary">
                        <ShieldAlert size={18} />
                        <span className="text-[10px] font-black uppercase tracking-widest">Admin Oversight</span>
                    </div>
                    <h1 className="text-4xl font-black italic tracking-tight uppercase">Platform <span className="text-primary">Control</span></h1>
                    <p className="text-muted-foreground">Monitor ecosystem health, legal disputes, and financial snapshots.</p>
                </div>

                {/* Admin Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {stats.map(stat => (
                        <Card key={stat.label} className="bg-charcoal/50 border-forest/10 relative overflow-hidden group">
                            <CardHeader className="pb-2">
                                <CardDescription className="text-[10px] font-black uppercase tracking-widest">{stat.label}</CardDescription>
                                <CardTitle className="text-3xl font-black italic">{stat.value}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className={`text-xs font-bold flex items-center gap-1 ${stat.trend.startsWith('+') ? 'text-primary' : 'text-destructive'}`}>
                                    <ArrowUpRight size={14} className={stat.trend.startsWith('-') ? 'rotate-90' : ''} />
                                    {stat.trend} vs last period
                                </div>
                            </CardContent>
                            <stat.icon size={60} className={`absolute -right-4 -bottom-4 opacity-5 group-hover:opacity-10 transition-opacity ${stat.color}`} />
                        </Card>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Dispute Management */}
                    <div className="lg:col-span-2">
                        <Card className="h-full border-destructive/20 bg-destructive/5">
                            <CardHeader className="flex flex-row items-center justify-between">
                                <div>
                                    <CardTitle className="text-xl">Active Disputes</CardTitle>
                                    <CardDescription>Escrow funds on hold due to collaborative conflicts.</CardDescription>
                                </div>
                                <Scale className="text-destructive" size={24} />
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {recentDisputes.map(dispute => (
                                        <div key={dispute.id} className="p-4 bg-background/50 border border-destructive/10 rounded-xl flex items-center justify-between group hover:border-destructive/30 transition-all">
                                            <div className="flex items-center gap-6">
                                                <div className="text-xs font-black text-destructive italic">{dispute.id}</div>
                                                <div>
                                                    <h4 className="font-bold text-sm">{dispute.creator} vs {dispute.brand}</h4>
                                                    <p className="text-[10px] text-muted-foreground">{dispute.reason} • {dispute.amount}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-1 bg-destructive/10 text-destructive rounded-lg">
                                                    {dispute.status}
                                                </span>
                                                <Button size="sm" variant="outline" className="h-8 text-[10px] border-destructive/20 text-destructive hover:bg-destructive hover:text-white">Mediate</Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <Button variant="ghost" className="w-full mt-6 text-xs text-muted-foreground">View all open cases</Button>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Platform Growth */}
                    <Card className="bg-charcoal/50 border-forest/10">
                        <CardHeader>
                            <CardTitle className="text-lg">Growth Pulse</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="h-40 flex items-end gap-2 px-2">
                                {[40, 70, 45, 90, 65, 80, 100].map((h, i) => (
                                    <div key={i} className="flex-1 bg-primary/20 hover:bg-primary rounded-t-sm transition-all cursor-crosshair" style={{ height: `${h}%` }} />
                                ))}
                            </div>
                            <div className="space-y-4">
                                <div className="flex justify-between items-center text-xs">
                                    <span className="text-muted-foreground">Verification Queue</span>
                                    <span className="font-bold">42 Creators</span>
                                </div>
                                <div className="flex justify-between items-center text-xs">
                                    <span className="text-muted-foreground">Avg. Take Rate</span>
                                    <span className="font-bold">2.5%</span>
                                </div>
                                <div className="flex justify-between items-center text-xs">
                                    <span className="text-muted-foreground">Server Load</span>
                                    <span className="font-bold text-primary">Normal</span>
                                </div>
                            </div>
                            <Button className="w-full italic font-black uppercase tracking-widest h-12">Platform Settings</Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </DashboardLayout>
    );
}
