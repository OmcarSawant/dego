"use client";

import React, { useState, useEffect, useRef } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
    User,
    Mail,
    Instagram,
    Youtube,
    Twitter,
    Globe,
    Camera,
    Shield,
    Bell,
    CheckCircle2,
    Trash2,
    Loader2
} from 'lucide-react';
import { creatorService } from '@/lib/services/creatorService';
import { useToast } from '@/components/ui/Toast';
import { Skeleton } from '@/components/ui/Skeleton';

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');

const ALL_CATEGORIES = ['Fitness', 'Technology', 'Lifestyle', 'Gaming', 'Fashion', 'Travel', 'Food', 'Education'];

export default function CreatorSettingsPage() {
    const { showToast } = useToast();
    const [activeTab, setActiveTab] = useState('profile');
    const [profile, setProfile] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
    const avatarInputRef = useRef<HTMLInputElement>(null);

    // Editable fields
    const [displayName, setDisplayName] = useState('');
    const [contactEmail, setContactEmail] = useState('');
    const [bio, setBio] = useState('');
    const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

    useEffect(() => {
        async function fetchProfile() {
            try {
                const data = await creatorService.getProfile();
                setProfile(data);
                setDisplayName(data?.display_name || '');
                setContactEmail(data?.contact_email || data?.user?.email || '');
                setBio(data?.bio || '');
                setSelectedCategories(data?.niche ? [data.niche] : (data?.categories || []));
            } catch (error) {
                console.error('Failed to load profile:', error);
                showToast('Failed to load profile', 'error');
            } finally {
                setIsLoading(false);
            }
        }
        fetchProfile();
    }, []);

    const handleSaveProfile = async () => {
        setIsSaving(true);
        try {
            await creatorService.updateProfile({
                display_name: displayName,
                contact_email: contactEmail,
                bio,
                niche: selectedCategories[0] || null,
                categories: selectedCategories
            });
            showToast('Profile updated successfully!', 'success');
        } catch (error: any) {
            const msg = error?.response?.data?.message || 'Failed to save profile';
            showToast(msg, 'error');
        } finally {
            setIsSaving(false);
        }
    };

    const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setIsUploadingAvatar(true);
        try {
            const avatarUrl = await creatorService.uploadAvatar(file);
            setProfile((prev: any) => ({ ...prev, avatar_url: avatarUrl }));
            showToast('Avatar uploaded!', 'success');
        } catch (error) {
            showToast('Failed to upload avatar', 'error');
        } finally {
            setIsUploadingAvatar(false);
        }
    };

    const toggleCategory = (cat: string) => {
        setSelectedCategories(prev => {
            if (prev.includes(cat)) {
                return prev.filter(c => c !== cat);
            }
            if (prev.length >= 3) {
                showToast('Maximum 3 categories allowed', 'error');
                return prev;
            }
            return [...prev, cat];
        });
    };

    const getAvatarSrc = () => {
        if (profile?.avatar_url) {
            return profile.avatar_url.startsWith('http') ? profile.avatar_url : `${API_BASE}${profile.avatar_url}`;
        }
        return `https://api.dicebear.com/7.x/avataaars/svg?seed=${displayName || 'User'}`;
    };

    const tabs = [
        { id: 'profile', label: 'Profile' },
        { id: 'social', label: 'Social Accounts' },
        { id: 'security', label: 'Security' },
        { id: 'notifications', label: 'Notifications' },
    ];

    return (
        <DashboardLayout role="creator">
            <div className="space-y-8 pb-12">
                <div className="flex flex-col gap-2">
                    <h1 className="text-4xl font-black italic tracking-tight uppercase">Settings</h1>
                    <p className="text-muted-foreground">Manage your creator identity and platform preferences.</p>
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
                    </aside>

                    {/* Main Content Area */}
                    <div className="flex-1 space-y-8">
                        {activeTab === 'profile' && (
                            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
                                <Card className="bg-charcoal/50 border-forest/20">
                                    <CardHeader>
                                        <CardTitle>Public Profile</CardTitle>
                                        <CardDescription>This information will be visible to brands on your public profile.</CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-8">
                                        {isLoading ? (
                                            <div className="space-y-4">
                                                <Skeleton className="h-24 w-24 rounded-2xl" />
                                                <Skeleton className="h-12 w-full" />
                                                <Skeleton className="h-12 w-full" />
                                                <Skeleton className="h-32 w-full" />
                                            </div>
                                        ) : (
                                            <>
                                                {/* Avatar Upload */}
                                                <div className="flex items-center gap-8">
                                                    <div className="relative group">
                                                        <img
                                                            src={getAvatarSrc()}
                                                            className="w-24 h-24 rounded-2xl border-2 border-primary/20 bg-background transition-transform group-hover:scale-105 object-cover"
                                                            alt={displayName}
                                                        />
                                                        <button
                                                            onClick={() => avatarInputRef.current?.click()}
                                                            disabled={isUploadingAvatar}
                                                            className="absolute -bottom-2 -right-2 p-2 bg-primary text-secondary rounded-lg shadow-lg hover:scale-110 transition-transform disabled:opacity-50"
                                                        >
                                                            {isUploadingAvatar ? <Loader2 size={16} className="animate-spin" /> : <Camera size={16} />}
                                                        </button>
                                                        <input
                                                            ref={avatarInputRef}
                                                            type="file"
                                                            accept="image/*"
                                                            className="hidden"
                                                            onChange={handleAvatarUpload}
                                                        />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <h4 className="font-bold">Profile Picture</h4>
                                                        <p className="text-xs text-muted-foreground">PNG, JPG up to 5MB. 400x400px recommended.</p>
                                                        <div className="flex gap-2 mt-2">
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() => avatarInputRef.current?.click()}
                                                                disabled={isUploadingAvatar}
                                                            >
                                                                {isUploadingAvatar ? 'Uploading...' : 'Update'}
                                                            </Button>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                    <div className="space-y-2">
                                                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Display Name</label>
                                                        <div className="relative">
                                                            <User className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                                                            <input
                                                                className="w-full bg-background border border-border rounded-xl py-3 pl-12 pr-4 outline-none focus:border-primary transition-all text-sm font-medium"
                                                                value={displayName}
                                                                onChange={(e) => setDisplayName(e.target.value)}
                                                                placeholder="Your display name"
                                                            />
                                                        </div>
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Contact Email</label>
                                                        <div className="relative">
                                                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                                                            <input
                                                                className="w-full bg-background border border-border rounded-xl py-3 pl-12 pr-4 outline-none focus:border-primary transition-all text-sm font-medium"
                                                                value={contactEmail}
                                                                onChange={(e) => setContactEmail(e.target.value)}
                                                                placeholder="your@email.com"
                                                            />
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="space-y-2">
                                                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Short Bio</label>
                                                    <textarea
                                                        className="w-full bg-background border border-border rounded-xl p-4 min-h-[120px] outline-none focus:border-primary transition-all text-sm font-medium resize-none"
                                                        placeholder="Tell brands what makes your content unique..."
                                                        value={bio}
                                                        onChange={(e) => setBio(e.target.value)}
                                                    />
                                                </div>

                                                <Button
                                                    className="w-full md:w-fit px-12"
                                                    onClick={handleSaveProfile}
                                                    disabled={isSaving}
                                                >
                                                    {isSaving ? (
                                                        <><Loader2 size={16} className="animate-spin mr-2" /> Saving...</>
                                                    ) : (
                                                        'Save Profile Changes'
                                                    )}
                                                </Button>
                                            </>
                                        )}
                                    </CardContent>
                                </Card>

                                <Card className="bg-charcoal/50 border-forest/20">
                                    <CardHeader>
                                        <CardTitle>Categories & Niche</CardTitle>
                                        <CardDescription>Select up to 3 categories that best describe your content.</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="flex flex-wrap gap-2">
                                            {ALL_CATEGORIES.map(cat => (
                                                <button
                                                    key={cat}
                                                    onClick={() => toggleCategory(cat)}
                                                    className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-widest border transition-all ${selectedCategories.includes(cat)
                                                        ? 'bg-primary/20 border-primary text-primary shadow-[0_0_15px_rgba(212,255,0,0.1)]'
                                                        : 'bg-background border-border text-muted-foreground hover:border-primary/50'
                                                        }`}
                                                >
                                                    {cat}
                                                </button>
                                            ))}
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        )}

                        {activeTab === 'social' && (
                            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
                                <Card className="bg-charcoal/50 border-forest/20">
                                    <CardHeader>
                                        <CardTitle>Connected Accounts</CardTitle>
                                        <CardDescription>Link your social media for automated performance tracking.</CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        {[
                                            { name: 'Instagram', icon: Instagram, color: 'text-pink-500', username: profile?.social_links?.instagram || '', status: profile?.social_links?.instagram ? 'Connected' : 'Not Linked' },
                                            { name: 'YouTube', icon: Youtube, color: 'text-red-500', username: profile?.social_links?.youtube || '', status: profile?.social_links?.youtube ? 'Connected' : 'Not Linked' },
                                            { name: 'Twitter', icon: Twitter, color: 'text-blue-400', username: profile?.social_links?.twitter || '', status: profile?.social_links?.twitter ? 'Connected' : 'Not Linked' },
                                            { name: 'TikTok', icon: Globe, color: 'text-white', username: profile?.social_links?.tiktok || '', status: profile?.social_links?.tiktok ? 'Connected' : 'Not Linked' },
                                        ].map((social) => (
                                            <div key={social.name} className="flex items-center justify-between p-4 bg-background border border-border rounded-xl">
                                                <div className="flex items-center gap-4">
                                                    <div className={`p-2 rounded-lg bg-charcoal ${social.color}`}>
                                                        <social.icon size={24} />
                                                    </div>
                                                    <div>
                                                        <h4 className="font-bold text-sm">{social.name}</h4>
                                                        <p className="text-xs text-muted-foreground">{social.username || 'Not connected'}</p>
                                                    </div>
                                                </div>
                                                {social.username ? (
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex items-center gap-1 text-[10px] font-bold text-primary uppercase">
                                                            <CheckCircle2 size={12} /> Syncing
                                                        </div>
                                                        <Button variant="ghost" size="icon" className="text-destructive"><Trash2 size={18} /></Button>
                                                    </div>
                                                ) : (
                                                    <Button variant="outline" size="sm">Connect</Button>
                                                )}
                                            </div>
                                        ))}
                                    </CardContent>
                                </Card>
                            </div>
                        )}

                        {activeTab === 'security' && (
                            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
                                <Card className="bg-charcoal/50 border-forest/20">
                                    <CardHeader>
                                        <CardTitle>Security Settings</CardTitle>
                                        <CardDescription>Manage your password and account security.</CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-6">
                                        <div className="p-6 bg-background border border-border rounded-xl space-y-4">
                                            <div className="flex items-center gap-3">
                                                <Shield size={20} className="text-primary" />
                                                <h4 className="font-bold">Password</h4>
                                            </div>
                                            <p className="text-sm text-muted-foreground">Change your password to keep your account secure.</p>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={async () => {
                                                    const currentPassword = prompt('Enter current password:');
                                                    if (!currentPassword) return;
                                                    const newPassword = prompt('Enter new password (min 8 chars):');
                                                    if (!newPassword) return;
                                                    try {
                                                        await creatorService.updateSecuritySettings({ currentPassword, newPassword });
                                                        showToast('Password updated successfully!', 'success');
                                                    } catch (err: any) {
                                                        showToast(err?.response?.data?.message || 'Failed to update password', 'error');
                                                    }
                                                }}
                                            >
                                                Change Password
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        )}

                        {activeTab === 'notifications' && (
                            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
                                <Card className="bg-charcoal/50 border-forest/20">
                                    <CardHeader>
                                        <CardTitle>Notification Preferences</CardTitle>
                                        <CardDescription>Choose what notifications you&apos;d like to receive.</CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        {[
                                            { label: 'New campaign invites', desc: 'Get notified when brands invite you to campaigns' },
                                            { label: 'Application updates', desc: 'Status changes on your campaign applications' },
                                            { label: 'Payment notifications', desc: 'Escrow deposits, releases, and withdrawals' },
                                            { label: 'Messages', desc: 'New messages from brands and collaborators' }
                                        ].map((item) => (
                                            <div key={item.label} className="flex items-center justify-between p-4 bg-background border border-border rounded-xl">
                                                <div>
                                                    <h4 className="font-bold text-sm">{item.label}</h4>
                                                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Bell size={16} className="text-primary" />
                                                    <span className="text-[10px] font-bold text-primary uppercase">On</span>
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
