"use client";

import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
    Building,
    Mail,
    Globe,
    Camera,
    CreditCard,
    Users,
    Bell,
    CheckCircle2,
    AlertCircle
} from 'lucide-react';

import { useSearchParams } from 'next/navigation';
import { useToast } from '@/components/ui/Toast';
import { businessService } from '@/lib/services/businessService';

export default function BusinessSettingsPage() {
    return (
        <React.Suspense fallback={<div className="h-screen bg-background animate-pulse" />}>
            <SettingsContent />
        </React.Suspense>
    );
}

function SettingsContent() {
    const searchParams = useSearchParams();
    const initialTab = searchParams.get('tab') || 'company';
    const [activeTab, setActiveTab] = useState(initialTab);
    const { showToast } = useToast();

    const [profile, setProfile] = useState<any>({});
    const [isSaving, setIsSaving] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    React.useEffect(() => {
        const loadProfile = async () => {
            try {
                const data = await businessService.getProfile();
                setProfile(data || {});
            } catch (err) {
                console.error("Failed to load profile", err);
            }
        };
        loadProfile();
    }, []);

    // Update tab if URL changes
    React.useEffect(() => {
        const tab = searchParams.get('tab');
        if (tab && (tab === 'company' || tab === 'billing' || tab === 'team' || tab === 'notifications')) {
            setActiveTab(tab);
        }
    }, [searchParams]);

    const tabs = [
        { id: 'company', label: 'Company Profile' },
        { id: 'billing', label: 'Billing & Plans' },
        { id: 'team', label: 'Team Members' },
        { id: 'notifications', label: 'Notifications' },
    ];

    const handleSaveProfile = async () => {
        setIsSaving(true);
        try {
            await businessService.updateProfile({
                company_name: profile.company_name,
                website: profile.website,
                bio: profile.bio
            });
            showToast('Profile updated successfully!', 'success');
        } catch (error) {
            showToast('Failed to update profile', 'error');
        } finally {
            setIsSaving(false);
        }
    };

    const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setIsUploading(true);
        try {
            const url = await businessService.uploadLogo(file);
            setProfile((p: any) => ({ ...p, logo_url: url }));
            showToast('Logo updated successfully!', 'success');
        } catch (error) {
            showToast('Failed to upload logo', 'error');
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <DashboardLayout role="business">
            <div className="space-y-8 pb-12">
                <div className="flex flex-col gap-2">
                    <h1 className="text-4xl font-black italic tracking-tight uppercase">Dashboard <span className="text-primary">Settings</span></h1>
                    <p className="text-muted-foreground">Configure your brand workspace and collaboration tools.</p>
                </div>

                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Sidebar Tabs */}
                    <aside className="lg:w-64 shrink-0">
                        <div className="bg-card border border-border rounded-xl p-2 space-y-1">
                            {tabs.map(tab => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`w-full text-left px-4 py-3 rounded-lg text-sm font-bold uppercase tracking-widest transition-all ${activeTab === tab.id
                                        ? 'bg-primary text-secondary shadow-lg shadow-primary/20'
                                        : 'text-muted-foreground hover:bg-forest/10 hover:text-primary'
                                        }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>

                        <div className="mt-8 p-6 rounded-2xl bg-primary/5 border border-primary/10">
                            <div className="flex items-center gap-2 text-primary mb-2">
                                <CheckCircle2 size={16} />
                                <span className="text-[10px] font-black uppercase tracking-widest">Growth Plan</span>
                            </div>
                            <p className="text-xs text-muted-foreground leading-relaxed mb-4">You are currently using the Growth tier with unlimited creator outreach.</p>
                            <Button variant="outline" size="sm" className="w-full text-[10px]">Upgrade Plan</Button>
                        </div>
                    </aside>

                    {/* Main Content Area */}
                    <div className="flex-1 space-y-8">
                        {activeTab === 'company' && (
                            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
                                <Card className="bg-charcoal/50 border-forest/20">
                                    <CardHeader>
                                        <CardTitle>Brand Identity</CardTitle>
                                        <CardDescription>Update your company logo and mission statement seen by creators.</CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-8">
                                        {/* Logo Upload */}
                                        <div className="flex items-center gap-8">
                                            <div className="relative group">
                                                <div className="w-24 h-24 rounded-2xl border-2 border-primary/20 bg-background flex items-center justify-center overflow-hidden">
                                                    <img
                                                        src={profile.logo_url || "https://api.dicebear.com/7.x/initials/svg?seed=Nike"}
                                                        className="w-16 h-16 object-cover"
                                                        alt="Company Logo"
                                                    />
                                                </div>
                                                <button
                                                    onClick={() => fileInputRef.current?.click()}
                                                    className="absolute -bottom-2 -right-2 p-2 bg-primary text-secondary rounded-lg shadow-lg hover:scale-110 transition-transform"
                                                    disabled={isUploading}
                                                >
                                                    <Camera size={16} />
                                                </button>
                                                <input
                                                    type="file"
                                                    ref={fileInputRef}
                                                    className="hidden"
                                                    accept="image/*"
                                                    onChange={handleLogoUpload}
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <h4 className="font-bold">Company Logo</h4>
                                                <p className="text-xs text-muted-foreground">SVG or PNG Preferred. Light and Dark variants supported.</p>
                                                <div className="flex gap-2 mt-2">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => fileInputRef.current?.click()}
                                                        disabled={isUploading}
                                                    >
                                                        {isUploading ? 'Uploading...' : 'Upload'}
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Company Name</label>
                                                <div className="relative">
                                                    <Building className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                                                    <input
                                                        className="w-full bg-background border border-border rounded-xl py-3 pl-12 pr-4 outline-none focus:border-primary transition-all text-sm font-medium"
                                                        value={profile.company_name || ""}
                                                        onChange={(e) => setProfile({ ...profile, company_name: e.target.value })}
                                                        placeholder="Nike Global Sports"
                                                    />
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Website</label>
                                                <div className="relative">
                                                    <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                                                    <input
                                                        className="w-full bg-background border border-border rounded-xl py-3 pl-12 pr-4 outline-none focus:border-primary transition-all text-sm font-medium"
                                                        value={profile.website || ""}
                                                        onChange={(e) => setProfile({ ...profile, website: e.target.value })}
                                                        placeholder="https://nike.com"
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Company Bio / Vision</label>
                                            <textarea
                                                className="w-full bg-background border border-border rounded-xl p-4 min-h-[120px] outline-none focus:border-primary transition-all text-sm font-medium resize-none"
                                                placeholder="Help creators understand your brand values..."
                                                value={profile.bio || ""}
                                                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                                            />
                                        </div>

                                        <Button
                                            className="w-full md:w-fit px-12"
                                            onClick={handleSaveProfile}
                                            disabled={isSaving}
                                        >
                                            {isSaving ? 'Updating...' : 'Update Company Info'}
                                        </Button>
                                    </CardContent>
                                </Card>
                            </div>
                        )}

                        {activeTab === 'billing' && (
                            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
                                <Card className="bg-charcoal/50 border-forest/20">
                                    <CardHeader>
                                        <CardTitle>Payment Methods</CardTitle>
                                        <CardDescription>Manage your corporate cards and billing details.</CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="p-6 rounded-2xl border border-primary/20 bg-primary/5 flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-charcoal rounded-xl flex items-center justify-center">
                                                    <CreditCard className="text-primary" />
                                                </div>
                                                <div>
                                                    <h4 className="font-bold">Visa Ending in 4242</h4>
                                                    <p className="text-xs text-muted-foreground">Expires 12/26 • Default Method</p>
                                                </div>
                                            </div>
                                            <Button variant="ghost" className="text-xs font-bold uppercase tracking-widest">Edit</Button>
                                        </div>
                                        <Button variant="outline" className="w-full border-dashed border-border py-8 text-muted-foreground hover:bg-forest/5 hover:border-primary/50">
                                            + Add New Payment Method
                                        </Button>
                                    </CardContent>
                                </Card>

                                <Card className="bg-destructive/5 border-destructive/20 border">
                                    <CardContent className="p-6 flex items-start gap-4">
                                        <AlertCircle className="text-destructive shrink-0" size={24} />
                                        <div>
                                            <h4 className="font-bold text-destructive mb-1">Unpaid Invoice</h4>
                                            <p className="text-sm text-foreground/80 mb-4">Your secondary backup method failed for invoice #DEGO-829. Please resolve to avoid campaign pauses.</p>
                                            <Button variant="ghost" size="sm" className="text-destructive font-black bg-destructive/10">Pay Now</Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        )}

                        {activeTab === 'team' && (
                            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
                                <Card className="bg-charcoal/50 border-forest/20">
                                    <CardHeader>
                                        <CardTitle>Team Members</CardTitle>
                                        <CardDescription>Manage your workspace collaborators and their permissions.</CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="p-6 rounded-2xl border border-primary/20 bg-primary/5 flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-charcoal rounded-xl flex items-center justify-center">
                                                    <Users className="text-primary" />
                                                </div>
                                                <div>
                                                    <h4 className="font-bold">Admin User</h4>
                                                    <p className="text-xs text-muted-foreground">Owner • Full Access</p>
                                                </div>
                                            </div>
                                            <Button variant="ghost" className="text-xs font-bold uppercase tracking-widest">Manage</Button>
                                        </div>
                                        <Button variant="outline" className="w-full border-dashed border-border py-8 text-muted-foreground hover:bg-forest/5 hover:border-primary/50">
                                            + Invite Team Member
                                        </Button>
                                    </CardContent>
                                </Card>
                            </div>
                        )}

                        {activeTab === 'notifications' && (
                            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
                                <Card className="bg-charcoal/50 border-forest/20">
                                    <CardHeader>
                                        <CardTitle>Notification Preferences</CardTitle>
                                        <CardDescription>Control how and when you receive alerts from DEGO.</CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        {[
                                            { label: 'Campaign Updates', desc: 'Alerts for new applicants and milestones' },
                                            { label: 'Messages', desc: 'Direct messages from creators' },
                                            { label: 'Payment Receipts', desc: 'Invoices and escrow funding confirmations' }
                                        ].map((setting, i) => (
                                            <div key={i} className="flex items-center justify-between p-4 border border-border rounded-xl bg-background/50">
                                                <div className="flex items-center gap-4">
                                                    <Bell className="text-muted-foreground" size={20} />
                                                    <div>
                                                        <h4 className="font-bold text-sm">{setting.label}</h4>
                                                        <p className="text-[10px] text-muted-foreground">{setting.desc}</p>
                                                    </div>
                                                </div>
                                                <div className="w-11 h-6 bg-primary rounded-full relative cursor-pointer shadow-lg shadow-primary/20">
                                                    <div className="w-4 h-4 bg-secondary rounded-full absolute top-1 right-1 shadow-sm"></div>
                                                </div>
                                            </div>
                                        ))}
                                    </CardContent>
                                </Card>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
