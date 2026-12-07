"use client";

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import {
    Instagram,
    Youtube,
    Twitter,
    MapPin,
    Star,
    TrendingUp,
    Users,
    ShieldCheck,
    Mail,
    Upload,
    ArrowLeft,
    CheckCircle2,
    X,
    MessageCircle,
    Heart,
    Eye,
    Zap,
    Scale,
    Tag,
    Plus,
    Link as LinkIcon,
    Play
} from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/components/ui/Toast';
import { clsx } from 'clsx';
import { useRouter } from 'next/navigation';
import { messageService } from '@/lib/services/messageService';
import { useAuthStore } from '@/store/authStore';
import ReportModal from '../modals/ReportModal';
import InviteModal from '../modals/InviteModal';
import { creatorService } from '@/lib/services/creatorService';
import { getFullUrl } from '@/lib/utils/url';

interface PortfolioItem {
    id: number;
    type: 'Reel' | 'Post';
    title: string;
    views: string;
    likes: string;
    comments: string;
    engagement: string;
    date: string;
    image: string;
    caption: string;
}

interface CreatorProfileProps {
    isDashboardView?: boolean;
    creatorId?: string;
}

export default function CreatorProfileClient({ isDashboardView = false, creatorId }: CreatorProfileProps) {
    const { showToast } = useToast();
    const router = useRouter();
    const { user } = useAuthStore();

    const [profile, setProfile] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedPost, setSelectedPost] = useState<PortfolioItem | null>(null);
    const [isInquiring, setIsInquiring] = useState(false);
    const [isReportModalOpen, setIsReportModalOpen] = useState(false);
    const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);

    // Editing state
    const [isEditing, setIsEditing] = useState(false);
    const [editData, setEditData] = useState<any>({});
    const [isSaving, setIsSaving] = useState(false);

    // Portfolio form state
    const [showPortfolioForm, setShowPortfolioForm] = useState(false);
    const [portfolioForm, setPortfolioForm] = useState({
        media_url: '',
        media_type: 'image' as 'image' | 'video' | 'link',
        description: ''
    });
    const [isAddingItem, setIsAddingItem] = useState(false);

    useEffect(() => {
        const fetchProfile = async () => {
            if (!creatorId || creatorId === 'undefined' || creatorId === 'null') {
                setIsLoading(false);
                return;
            }

            try {
                const data = await creatorService.getProfile(creatorId);
                setProfile(data);
            } catch (error) {
                console.error('Failed to fetch profile', error);
                showToast("Failed to load profile data", "error");
            } finally {
                setIsLoading(false);
            }
        };
        fetchProfile();
    }, [creatorId, showToast]);

    const handleMessage = async () => {
        if (!user) {
            showToast("Please login to message creators", "error");
            return;
        }

        setIsInquiring(true);
        showToast("Opening conversation...", "info");

        try {
            const thread = await messageService.startConversation(creatorId!, user.id);
            if (thread) {
                router.push(`/business/messages?threadId=${thread.id}`);
            } else {
                throw new Error("Failed to start thread");
            }
        } catch (error) {
            showToast("Failed to open messenger.", "error");
            setIsInquiring(false);
        }
    };

    const handleInquiry = async () => {
        if (!selectedPost || !user) return;

        setIsInquiring(true);
        showToast("Creating inquiry thread...", "info");

        try {
            const thread = await messageService.startConversation(creatorId!, user.id);
            if (thread) {
                router.push(`/business/messages?threadId=${thread.id}`);
            } else {
                throw new Error("Failed to start thread");
            }
        } catch (error) {
            showToast("Failed to create inquiry.", "error");
            setIsInquiring(false);
        }
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const payload = {
                display_name: editData.display_name,
                bio: editData.bio,
                country: editData.country,
                niche: editData.niche,
            };
            console.log('[CreatorProfile] Saving changes with payload:', payload);
            await creatorService.updateProfile(payload);
            const updatedProfile = await creatorService.getProfile(creatorId!);
            setProfile(updatedProfile);
            setIsEditing(false);
            showToast("Profile updated successfully", "success");
        } catch (error) {
            showToast("Failed to update profile", "error");
        } finally {
            setIsSaving(false);
        }
    };

    const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        showToast("Uploading avatar...", "info");
        try {
            const avatarUrl = await creatorService.uploadAvatar(file);
            setProfile({ ...profile, avatar_url: avatarUrl });
            showToast("Avatar updated", "success");
        } catch (error) {
            showToast("Avatar upload failed", "error");
        }
    };

    const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        showToast("Uploading cover...", "info");
        try {
            const coverUrl = await creatorService.uploadCover(file);
            setProfile({ ...profile, cover_url: coverUrl });
            showToast("Cover updated", "success");
        } catch (error) {
            showToast("Cover upload failed", "error");
        }
    };

    const portfolio: PortfolioItem[] = profile?.portfolio?.map((item: any) => ({
        id: item.id,
        type: item.media_type === 'video' ? 'Reel' : 'Post',
        title: item.description || item.title || '',
        views: item.views?.toLocaleString() || '0',
        likes: item.likes?.toLocaleString() || '0',
        comments: item.comments?.toLocaleString() || '0',
        engagement: item.engagement || '0%',
        date: new Date(item.created_at).toLocaleDateString(),
        image: getFullUrl(item.media_url) || getFullUrl(item.image_url) || 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&h=1200&fit=crop',
        caption: item.description || ''
    })) || [];

    // Helper to get thumbnail from video URLs
    const getVideoThumbnail = (url: string): string | null => {
        if (!url) return null;
        // YouTube
        const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([\w-]+)/);
        if (ytMatch) return `https://img.youtube.com/vi/${ytMatch[1]}/hqdefault.jpg`;
        // For other platforms, return null (will use placeholder)
        return null;
    };

    // Helper to determine if a URL is a video
    const isVideoUrl = (url: string): boolean => {
        if (!url) return false;
        return /youtube\.com|youtu\.be|vimeo\.com|\.mp4|\.webm/i.test(url);
    };

    // Get display image for a portfolio item
    const getPortfolioImage = (item: PortfolioItem): string => {
        if (item.image) {
            const thumbnail = getVideoThumbnail(item.image);
            if (thumbnail) return thumbnail;
            return item.image;
        }
        return 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&h=1200&fit=crop';
    };

    useEffect(() => {
        if (selectedPost) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
    }, [selectedPost]);

    const getSocialUrl = (platform: string, handle: string) => {
        if (!handle) return '#';
        if (handle.startsWith('http')) return handle;

        const cleanHandle = handle.replace(/^@/, '');
        switch (platform.toLowerCase()) {
            case 'instagram': return `https://instagram.com/${cleanHandle}`;
            case 'youtube': return handle.startsWith('@') ? `https://youtube.com/${handle}` : `https://youtube.com/@${cleanHandle}`;
            case 'twitter': return `https://twitter.com/${cleanHandle}`;
            case 'tiktok': return `https://tiktok.com/@${cleanHandle}`;
            default: return '#';
        }
    };

    if (isLoading) {
        return <div className="min-h-screen flex items-center justify-center bg-background">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary"></div>
        </div>;
    }

    return (
        <div className={clsx(
            "text-foreground selection:bg-primary selection:text-primary-foreground",
            !isDashboardView && "min-h-screen bg-background"
        )}>
            {/* Header / Navigation - Hidden in Dashboard */}
            {!isDashboardView && (
                <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-background/80 backdrop-blur-xl">
                    <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                        <Link href="/search" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                            <ArrowLeft size={16} /> Back to Search
                        </Link>
                        <div className="flex items-center gap-4">
                            <Button variant="outline" size="sm" className="hidden sm:flex" onClick={() => setIsReportModalOpen(true)}>Report Profile</Button>
                            <Button size="sm" onClick={() => showToast("Invite sent successfully!", "success")}>Hire {profile?.display_name || 'Creator'}</Button>
                        </div>
                    </div>
                </nav>
            )}

            <main className={clsx(
                "transition-all duration-300",
                !isDashboardView && "pt-16"
            )}>
                <div className="h-64 md:h-[400px] relative overflow-hidden group border-b border-primary/20">
                    <img
                        src={getFullUrl(profile?.cover_url) || "https://images.unsplash.com/photo-1486218119243-13883505764c?w=1600&h=600&fit=crop"}
                        className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105 opacity-60"
                        alt="Profile Banner"
                    />
                    {isEditing && (
                        <label className="absolute inset-0 flex items-center justify-center bg-black/30 cursor-pointer opacity-0 hover:opacity-100 transition-opacity z-10">
                            <div className="bg-charcoal/80 border border-white/20 px-4 py-2 rounded-xl flex items-center gap-2 text-white font-bold uppercase italic">
                                <Upload size={16} className="text-primary" /> Change Cover
                            </div>
                            <input type="file" className="hidden" onChange={handleCoverUpload} accept="image/*" />
                        </label>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
                    <div className="absolute bottom-12 left-6 md:left-12 opacity-20">
                        <div className="text-8xl font-black italic tracking-tighter uppercase select-none pointer-events-none text-white/10">PREMIUM CREATOR</div>
                    </div>
                </div>

                <div className="max-w-7xl mx-auto px-6">
                    <div className="relative -mt-20 md:-mt-32 flex flex-col md:flex-row md:items-end justify-between gap-8 pb-12 border-b border-white/5">
                        <div className="space-y-4">
                            <div className="relative inline-block">
                                <img
                                    src={getFullUrl(profile?.avatar_url) || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile?.name || 'Creator'}`}
                                    className="w-40 h-40 md:w-56 md:h-56 rounded-3xl border-8 border-background bg-charcoal shadow-2xl object-cover"
                                    alt={profile?.name || 'Creator'}
                                />
                                {isEditing && (
                                    <label className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-3xl cursor-pointer opacity-0 hover:opacity-100 transition-opacity z-10">
                                        <Upload size={32} className="text-white" />
                                        <input type="file" className="hidden" onChange={handleAvatarUpload} accept="image/*" />
                                    </label>
                                )}
                                <div className="absolute bottom-4 right-4 w-10 h-10 bg-primary rounded-full flex items-center justify-center border-4 border-background shadow-lg">
                                    <CheckCircle2 size={24} className="text-secondary" />
                                </div>
                            </div>

                            <div>
                                <div className="flex items-center gap-4 mb-2">
                                    {isEditing ? (
                                        <input
                                            type="text"
                                            value={editData.display_name}
                                            onChange={(e) => setEditData({ ...editData, display_name: e.target.value })}
                                            className="bg-charcoal border border-primary/20 rounded-xl px-4 py-2 text-2xl font-black italic w-full uppercase text-white"
                                        />
                                    ) : (
                                        <h1 className="text-4xl md:text-5xl font-black tracking-tight uppercase italic">{profile?.display_name || profile?.name || 'Creator'} <span className="text-primary underline">Performance</span></h1>
                                    )}
                                </div>
                                <div className="flex flex-wrap items-center gap-4 text-muted-foreground">
                                    <div className="flex items-center gap-1 text-sm font-medium">
                                        <MapPin size={16} className="text-primary" />
                                        {isEditing ? (
                                            <input
                                                type="text"
                                                value={editData.country}
                                                onChange={(e) => setEditData({ ...editData, country: e.target.value })}
                                                placeholder="Country"
                                                className="bg-charcoal border border-primary/20 rounded-lg px-2 py-1 text-sm text-white"
                                            />
                                        ) : (
                                            profile?.country || 'Global'
                                        )}
                                    </div>
                                    <div className="flex items-center gap-1 text-sm font-medium">
                                        <Tag size={16} className="text-primary" />
                                        {isEditing ? (
                                            <select
                                                value={editData.niche}
                                                onChange={(e) => setEditData({ ...editData, niche: e.target.value })}
                                                className="bg-charcoal border border-primary/20 rounded-lg px-2 py-1 text-sm text-white outline-none focus:border-primary cursor-pointer hover:border-primary/50 transition-colors"
                                            >
                                                <option value="" disabled className="bg-charcoal">Select Niche</option>
                                                {[
                                                    'Lifestyle', 'Tech & Gaming', 'Fashion & Beauty', 'Fitness & Health',
                                                    'Food & Cooking', 'Travel & Adventure', 'Education & Learning',
                                                    'Entertainment', 'Finance & Business', 'Art & Design', 'Music',
                                                    'Sports', 'Parenting', 'Other'
                                                ].map(n => (
                                                    <option key={n} value={n} className="bg-charcoal">{n}</option>
                                                ))}
                                            </select>
                                        ) : (
                                            profile?.niche || 'Niche'
                                        )}
                                    </div>
                                    <div className="flex items-center gap-4">
                                        {profile?.social_accounts?.map((acc: any) => (
                                            <div key={acc.id} className="flex items-center gap-1.5 group">
                                                {acc.platform === 'instagram' && <Instagram size={18} className="text-primary" />}
                                                {acc.platform === 'youtube' && <Youtube size={18} className="text-primary" />}
                                                {acc.platform === 'twitter' && <Twitter size={18} className="text-primary" />}
                                                {acc.platform === 'tiktok' && <Zap size={18} className="text-primary" />}
                                                <span className="text-xs font-bold text-white group-hover:text-primary transition-colors">
                                                    {(acc.followers_count || 0).toLocaleString()}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col gap-6">
                            {/* Social Links Row */}
                            <div className="flex items-center gap-4 py-2">
                                {profile?.social_accounts?.map((acc: any) => (
                                    <a
                                        key={acc.id}
                                        href={getSocialUrl(acc.platform, acc.handle)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-12 h-12 rounded-xl bg-charcoal/50 border border-white/5 flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/50 hover:bg-primary/5 transition-all group scale-100 hover:scale-110 active:scale-95 shadow-lg"
                                        title={`${acc.platform}: ${acc.handle}`}
                                    >
                                        {acc.platform === 'instagram' && <Instagram size={24} className="group-hover:drop-shadow-[0_0_8px_rgba(212,255,0,0.5)]" />}
                                        {acc.platform === 'youtube' && <Youtube size={24} className="group-hover:drop-shadow-[0_0_8px_rgba(212,255,0,0.5)]" />}
                                        {acc.platform === 'twitter' && <Twitter size={24} className="group-hover:drop-shadow-[0_0_8px_rgba(212,255,0,0.5)]" />}
                                        {acc.platform === 'tiktok' && <Zap size={24} className="group-hover:drop-shadow-[0_0_8px_rgba(212,255,0,0.5)]" />}
                                    </a>
                                ))}
                            </div>

                            <div className="flex flex-wrap gap-4">
                                {!isDashboardView ? (
                                    <>
                                        <Button
                                            variant="outline"
                                            className="h-14 px-8 border-primary/20 bg-charcoal/50 backdrop-blur-md gap-2 shadow-xl"
                                            onClick={handleMessage}
                                            disabled={isInquiring}
                                        >
                                            <Mail size={20} /> Message
                                        </Button>
                                        <Button
                                            className="h-14 px-8 text-lg italic uppercase font-black tracking-widest gap-2 shadow-[0_0_30px_rgba(212,255,0,0.3)]"
                                            onClick={() => setIsInviteModalOpen(true)}
                                        >
                                            Invite to Campaign
                                        </Button>
                                    </>
                                ) : (
                                    <div className="flex gap-4">
                                        <Button
                                            variant="outline"
                                            className="h-14 px-8 border-primary/20 bg-charcoal/50 backdrop-blur-md gap-2 shadow-xl"
                                            onClick={() => {
                                                if (isEditing) {
                                                    setIsEditing(false);
                                                } else {
                                                    setIsEditing(true);
                                                    setEditData({
                                                        display_name: profile?.display_name || profile?.name,
                                                        bio: profile?.bio,
                                                        country: profile?.country || '',
                                                        niche: profile?.niche || ''
                                                    });
                                                }
                                            }}
                                        >
                                            {isEditing ? 'Cancel Edit' : 'Edit Profile'}
                                        </Button>
                                        {isEditing && (
                                            <Button
                                                onClick={handleSave}
                                                disabled={isSaving}
                                                className="h-14 px-8 bg-primary text-secondary font-black uppercase italic shadow-[0_0_30px_rgba(212,255,0,0.3)]"
                                            >
                                                {isSaving ? "Saving..." : "Save Changes"}
                                            </Button>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 py-12">
                        <div className="lg:col-span-2 space-y-12">
                            <section>
                                <h2 className="text-2xl font-bold mb-6 flex items-center gap-3 italic">
                                    <span className="w-8 h-[2px] bg-primary rounded-full" /> Performance Overview
                                </h2>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                                    {[
                                        { label: 'Followers', value: profile?.metadata?.followers || '0', icon: Users, color: 'text-primary' },
                                        { label: 'Avg. Views', value: profile?.metadata?.avg_views || '0', icon: TrendingUp, color: 'text-blue-400' },
                                        { label: 'Eng. Rate', value: profile?.metadata?.engagement_rate || '0%', icon: Star, color: 'text-yellow-400' },
                                    ].map((stat) => (
                                        <Card key={stat.label} className="bg-charcoal border-forest/20 group hover:border-primary/50 transition-colors">
                                            <CardContent className="p-6">
                                                <div className="flex items-center justify-between mb-2">
                                                    <stat.icon className={stat.color} size={20} />
                                                    <span className="text-[10px] font-black tracking-widest uppercase text-muted-foreground">Certified</span>
                                                </div>
                                                <p className="text-3xl font-black italic">{stat.value}</p>
                                                <p className="text-xs text-muted-foreground font-medium uppercase mt-1">{stat.label}</p>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            </section>

                            <section className="space-y-6">
                                <h2 className="text-2xl font-bold flex items-center gap-3 italic text-primary">
                                    <span className="w-8 h-[2px] bg-white rounded-full" /> About
                                </h2>
                                {isEditing ? (
                                    <textarea
                                        value={editData.bio}
                                        onChange={(e) => setEditData({ ...editData, bio: e.target.value })}
                                        className="w-full bg-charcoal border border-primary/20 rounded-2xl p-6 text-lg text-white leading-relaxed min-h-[150px]"
                                        placeholder="Write your bio..."
                                    />
                                ) : (
                                    <p className="text-lg text-muted-foreground leading-relaxed max-w-3xl">
                                        {profile?.bio || 'No bio available yet. Use the profile editor to tell the world about yourself!'}
                                    </p>
                                )}
                            </section>

                            <section>
                                <div className="flex items-center justify-between mb-8">
                                    <h2 className="text-2xl font-bold flex items-center gap-3 italic">
                                        <span className="w-8 h-[2px] bg-primary rounded-full" /> Recent Work
                                    </h2>
                                    {isEditing && (
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="border-primary/20 hover:bg-primary/10 gap-2"
                                            onClick={() => setShowPortfolioForm(!showPortfolioForm)}
                                        >
                                            <Plus size={16} />
                                            {showPortfolioForm ? 'Cancel' : 'Add Item'}
                                        </Button>
                                    )}
                                </div>

                                {/* Portfolio Add Form */}
                                {isEditing && showPortfolioForm && (
                                    <div className="mb-8 p-6 bg-charcoal/80 border border-primary/20 rounded-2xl space-y-4 animate-in slide-in-from-top-2">
                                        <h3 className="text-lg font-bold italic flex items-center gap-2">
                                            <LinkIcon size={18} className="text-primary" />
                                            Add Portfolio Item
                                        </h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Media URL</label>
                                                <input
                                                    type="url"
                                                    value={portfolioForm.media_url}
                                                    onChange={(e) => setPortfolioForm({ ...portfolioForm, media_url: e.target.value })}
                                                    placeholder="https://youtube.com/watch?v=... or image URL"
                                                    className="w-full bg-background border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-muted-foreground focus:border-primary focus:outline-none transition-colors"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Type</label>
                                                <div className="flex gap-2">
                                                    {(['image', 'video', 'link'] as const).map(type => (
                                                        <button
                                                            key={type}
                                                            onClick={() => setPortfolioForm({ ...portfolioForm, media_type: type })}
                                                            className={`flex-1 px-4 py-3 rounded-xl text-sm font-bold uppercase tracking-wider transition-all border ${portfolioForm.media_type === type
                                                                ? 'bg-primary text-secondary border-primary'
                                                                : 'bg-background border-white/10 text-muted-foreground hover:border-primary/50'
                                                                }`}
                                                        >
                                                            {type}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Description</label>
                                            <input
                                                type="text"
                                                value={portfolioForm.description}
                                                onChange={(e) => setPortfolioForm({ ...portfolioForm, description: e.target.value })}
                                                placeholder="Brief description of this work..."
                                                className="w-full bg-background border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-muted-foreground focus:border-primary focus:outline-none transition-colors"
                                            />
                                        </div>

                                        {/* URL Preview */}
                                        {portfolioForm.media_url && (
                                            <div className="flex items-center gap-3 p-3 bg-background/50 rounded-xl border border-white/5">
                                                {getVideoThumbnail(portfolioForm.media_url) ? (
                                                    <img src={getVideoThumbnail(portfolioForm.media_url)!} alt="Preview" className="w-16 h-12 object-cover rounded-lg" />
                                                ) : (
                                                    <div className="w-16 h-12 bg-charcoal rounded-lg flex items-center justify-center">
                                                        <LinkIcon size={16} className="text-muted-foreground" />
                                                    </div>
                                                )}
                                                <span className="text-xs text-muted-foreground truncate flex-1">{portfolioForm.media_url}</span>
                                            </div>
                                        )}

                                        <Button
                                            onClick={async () => {
                                                if (!portfolioForm.media_url) {
                                                    showToast("Please enter a URL", "error");
                                                    return;
                                                }
                                                setIsAddingItem(true);
                                                try {
                                                    // Auto-detect video URLs
                                                    const mediaType = isVideoUrl(portfolioForm.media_url) ? 'video' : portfolioForm.media_type;
                                                    await creatorService.addPortfolioItem({
                                                        media_url: portfolioForm.media_url,
                                                        media_type: mediaType,
                                                        description: portfolioForm.description || ''
                                                    });
                                                    showToast("Portfolio item added!", "success");
                                                    setPortfolioForm({ media_url: '', media_type: 'image', description: '' });
                                                    setShowPortfolioForm(false);
                                                    const updated = await creatorService.getProfile(creatorId!);
                                                    setProfile(updated);
                                                } catch (error) {
                                                    showToast("Failed to add item", "error");
                                                } finally {
                                                    setIsAddingItem(false);
                                                }
                                            }}
                                            disabled={isAddingItem || !portfolioForm.media_url}
                                            className="w-full h-12 bg-primary text-secondary font-black uppercase italic tracking-wider shadow-[0_0_20px_rgba(212,255,0,0.2)] disabled:opacity-50"
                                        >
                                            {isAddingItem ? 'Adding...' : 'Add to Portfolio'}
                                        </Button>
                                    </div>
                                )}
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                                    {portfolio.map(item => (
                                        <div
                                            key={item.id}
                                            className="group cursor-pointer relative"
                                            onClick={() => setSelectedPost(item)}
                                        >
                                            <div className="relative aspect-[2/3] rounded-2xl overflow-hidden mb-3 border border-border group-hover:border-primary transition-all">
                                                <img src={getPortfolioImage(item)} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt="" />
                                                {/* Video play icon overlay */}
                                                {(item.type === 'Reel' || isVideoUrl(item.image)) && (
                                                    <div className="absolute inset-0 flex items-center justify-center">
                                                        <div className="w-12 h-12 rounded-full bg-black/60 border-2 border-white/80 flex items-center justify-center backdrop-blur-sm group-hover:scale-110 transition-transform">
                                                            <Play size={20} className="text-white ml-0.5" fill="white" />
                                                        </div>
                                                    </div>
                                                )}
                                                <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4">
                                                    <p className="text-primary font-bold text-sm italic">{item.type}</p>
                                                    <p className="text-white text-xs font-medium">{item.views} Views</p>
                                                </div>
                                            </div>
                                            <h4 className="font-bold text-sm truncate">{item.title || item.caption || 'Untitled'}</h4>

                                            {isEditing && (
                                                <button
                                                    className="absolute top-2 right-2 p-1 bg-red-500 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity z-20"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        if (confirm("Delete this portfolio item?")) {
                                                            creatorService.deletePortfolioItem(String(item.id)).then(() => {
                                                                showToast("Item deleted", "success");
                                                                creatorService.getProfile(creatorId!).then(setProfile);
                                                            });
                                                        }
                                                    }}
                                                >
                                                    <X size={12} />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </section>

                            {isEditing && (
                                <section className="p-8 bg-charcoal border border-primary/20 rounded-3xl space-y-6">
                                    <h2 className="text-2xl font-bold flex items-center gap-3 italic">
                                        <span className="w-8 h-[2px] bg-primary rounded-full" /> Manage Socials
                                    </h2>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {['instagram', 'youtube', 'tiktok'].map(platform => {
                                            const existing = profile?.social_accounts?.find((s: any) => s.platform === platform);
                                            return (
                                                <div key={platform} className="p-4 bg-background rounded-2xl border border-white/5 space-y-3">
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-2 capitalize font-bold text-white">
                                                            {platform === 'instagram' && <Instagram size={18} className="text-primary" />}
                                                            {platform === 'youtube' && <Youtube size={18} className="text-primary" />}
                                                            {platform === 'tiktok' && <Zap size={18} className="text-primary" />}
                                                            {platform}
                                                        </div>
                                                        {existing && (
                                                            <Button
                                                                size="sm"
                                                                variant="ghost"
                                                                className="h-8 text-[10px] text-red-400 hover:text-red-300 hover:bg-red-500/10"
                                                                onClick={() => {
                                                                    if (confirm(`Remove ${platform} link?`)) {
                                                                        creatorService.removeSocialLink(existing.id).then(() => {
                                                                            showToast(`${platform} removed`, "success");
                                                                            creatorService.getProfile(creatorId!).then(setProfile);
                                                                        });
                                                                    }
                                                                }}
                                                            >
                                                                Remove
                                                            </Button>
                                                        )}
                                                    </div>
                                                    <input
                                                        type="text"
                                                        placeholder={`@handle or channel id`}
                                                        defaultValue={existing?.handle || ""}
                                                        className="w-full bg-charcoal border border-white/5 rounded-lg px-3 py-2 text-sm text-white"
                                                        onBlur={(e) => {
                                                            const val = e.target.value.trim();
                                                            if (val && val !== existing?.handle) {
                                                                const followers = prompt(`Enter ${platform} follower count:`, existing?.followers_count?.toString() || "0");
                                                                creatorService.addSocialLink({
                                                                    platform,
                                                                    handle: val,
                                                                    followers_count: parseInt(followers || "0")
                                                                }).then(() => {
                                                                    showToast(`${platform} updated`, "success");
                                                                    creatorService.getProfile(creatorId!).then(setProfile);
                                                                });
                                                            }
                                                        }}
                                                    />
                                                </div>
                                            );
                                        })}
                                    </div>
                                </section>
                            )}
                        </div>

                        <div className="space-y-8">
                            <Card className="bg-forest/5 border-primary/20 p-8 text-center space-y-6">
                                <ShieldCheck size={48} className="mx-auto text-primary" />
                                <h3 className="text-xl font-bold mb-2 uppercase italic">Verified Creator</h3>
                                <p className="text-sm text-muted-foreground">{profile?.display_name || profile?.name || 'Creator'} has completed the identity consensus and legal audit.</p>
                            </Card>
                        </div>
                    </div>
                </div>
            </main>

            {/* Post Detail Modal */}
            {selectedPost && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 animate-in fade-in duration-300">
                    <div
                        className="absolute inset-0 bg-background/90 backdrop-blur-xl"
                        onClick={() => setSelectedPost(null)}
                    />

                    <div className="relative w-full max-w-6xl max-h-[90vh] bg-charcoal rounded-3xl border border-white/10 shadow-[0_32px_120px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col md:flex-row animate-in zoom-in-95 duration-500">
                        {/* Visual Side */}
                        <div className="md:w-[60%] bg-black relative flex items-center justify-center overflow-hidden">
                            <img
                                src={selectedPost.image}
                                className="max-w-full max-h-full object-contain"
                                alt={selectedPost.title}
                            />
                            {selectedPost.type === 'Reel' && (
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <div className="w-20 h-20 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 group-hover:scale-110 transition-transform cursor-pointer">
                                        <div className="w-0 h-0 border-t-[10px] border-t-transparent border-l-[18px] border-l-white border-b-[10px] border-b-transparent ml-2" />
                                    </div>
                                </div>
                            )}
                            <div className="absolute top-6 left-6">
                                <span className="px-3 py-1 bg-primary text-secondary text-[10px] font-black uppercase tracking-widest rounded-full italic">
                                    {selectedPost.type}
                                </span>
                            </div>
                        </div>

                        {/* Content Side */}
                        <div className="flex-1 flex flex-col bg-charcoal border-l border-white/5">
                            <div className="p-6 border-b border-white/5 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <img src={getFullUrl(profile?.avatar_url) || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile?.name || 'Creator'}`} className="w-10 h-10 rounded-full border border-white/10" alt="" />
                                    <div>
                                        <p className="font-bold text-sm">{profile?.display_name || profile?.name || 'Creator'}</p>
                                        <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest italic">{selectedPost.date}</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setSelectedPost(null)}
                                    className="p-2 hover:bg-white/5 rounded-full transition-colors text-muted-foreground hover:text-white"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto p-8 space-y-10">
                                {/* Metrics Grid */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-1">
                                        <div className="flex items-center gap-2 text-primary">
                                            <Eye size={14} />
                                            <span className="text-[10px] font-black uppercase tracking-widest">Views</span>
                                        </div>
                                        <p className="text-2xl font-black italic">{selectedPost.views}</p>
                                    </div>
                                    <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-1">
                                        <div className="flex items-center gap-2 text-primary">
                                            <Heart size={14} />
                                            <span className="text-[10px] font-black uppercase tracking-widest">Likes</span>
                                        </div>
                                        <p className="text-2xl font-black italic">{selectedPost.likes}</p>
                                    </div>
                                    <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-1">
                                        <div className="flex items-center gap-2 text-primary">
                                            <MessageCircle size={14} />
                                            <span className="text-[10px] font-black uppercase tracking-widest">Comments</span>
                                        </div>
                                        <p className="text-2xl font-black italic">{selectedPost.comments}</p>
                                    </div>
                                    <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-1">
                                        <div className="flex items-center gap-2 text-primary">
                                            <Zap size={14} />
                                            <span className="text-[10px] font-black uppercase tracking-widest">Engagement</span>
                                        </div>
                                        <p className="text-2xl font-black italic">{selectedPost.engagement}</p>
                                    </div>
                                </div>

                                {/* Caption Section */}
                                <div className="space-y-4">
                                    <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Original Caption</h4>
                                    <p className="text-sm leading-relaxed text-muted-foreground italic font-medium">
                                        {selectedPost.caption}
                                    </p>
                                </div>

                                {/* AI Intelligence Tip */}
                                <div className="p-6 bg-primary/5 border border-primary/20 rounded-2xl space-y-3 relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:rotate-12 transition-transform">
                                        <Scale size={48} />
                                    </div>
                                    <h5 className="text-[10px] font-black uppercase tracking-widest text-primary italic flex items-center gap-2">
                                        <Zap size={12} fill="currentColor" /> DEGO Intelligence Tip
                                    </h5>
                                    <p className="text-xs font-medium text-white/80 leading-relaxed italic">
                                        This {selectedPost.type.toLowerCase()} has 24% higher retention than category averages. Audience sentiment is strongly positive around the &quot;Discipline&quot; theme.
                                    </p>
                                </div>
                            </div>

                            <div className="p-6 border-t border-white/5 bg-charcoal/50">
                                <Button
                                    className="w-full h-14 italic font-black uppercase tracking-widest gap-2"
                                    onClick={handleInquiry}
                                    disabled={isInquiring}
                                >
                                    {isInquiring ? "Redirecting..." : "Inquire about similar content"}
                                    <ArrowLeft className="rotate-180" size={18} />
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {isReportModalOpen && (
                <ReportModal
                    targetId={creatorId || 'unknown'}
                    targetName={profile?.display_name || profile?.name || 'Creator'}
                    type="user"
                    onClose={() => setIsReportModalOpen(false)}
                />
            )}

            {isInviteModalOpen && (
                <InviteModal
                    creatorId={creatorId!}
                    creatorName={profile?.display_name || profile?.name || 'Creator'}
                    onClose={() => setIsInviteModalOpen(false)}
                />
            )}
        </div>
    );
}
