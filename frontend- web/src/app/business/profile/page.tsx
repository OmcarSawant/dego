"use client";

import React, { useState, useEffect, useRef } from 'react';
import { businessService } from '@/lib/services/businessService';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
    Users, MapPin, Globe, Mail, Phone,
    Instagram, Twitter, Youtube, CheckCircle2,
    Upload, Edit3, Save, ExternalLink, Briefcase,
    Building2, ShieldCheck, Zap, Download, X, Loader2
} from 'lucide-react';
import { clsx } from 'clsx';
import { useToast } from '@/components/ui/Toast';

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');

export default function BusinessProfilePage() {
    const { showToast } = useToast();
    const [profile, setProfile] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [editData, setEditData] = useState<any>(null);
    const [uploadingLogo, setUploadingLogo] = useState(false);
    const [uploadingCover, setUploadingCover] = useState(false);

    const logoInputRef = useRef<HTMLInputElement>(null);
    const coverInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const data = await businessService.getProfile();
                setProfile(data);
                setEditData(data);
            } catch (error) {
                console.error('Failed to fetch business profile', error);
                showToast("Failed to load profile", "error");
            } finally {
                setIsLoading(false);
            }
        };
        fetchProfile();
    }, [showToast]);

    const handleSave = async () => {
        setIsSaving(true);
        try {
            // Only send editable fields, exclude nested relations and metadata
            const { payment_methods, analytics, isComplete, id, user_id, created_at, updated_at, ...editableFields } = editData;
            await businessService.updateProfile(editableFields);
            const refreshed = await businessService.getProfile();
            setProfile(refreshed);
            setEditData(refreshed);
            setIsEditing(false);
            showToast("Profile updated successfully!", "success");
        } catch (error) {
            showToast("Failed to update profile", "error");
        } finally {
            setIsSaving(false);
        }
    };

    const handleCancel = () => {
        setEditData(profile);
        setIsEditing(false);
    };

    const handleFieldChange = (field: string, value: string) => {
        setEditData((prev: any) => ({ ...prev, [field]: value }));
    };

    const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploadingLogo(true);
        try {
            const logoUrl = await businessService.uploadLogo(file);
            setEditData((prev: any) => ({ ...prev, logo_url: logoUrl }));
            setProfile((prev: any) => ({ ...prev, logo_url: logoUrl }));
            showToast("Logo uploaded!", "success");
        } catch (error) {
            showToast("Failed to upload logo", "error");
        } finally {
            setUploadingLogo(false);
        }
    };

    const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploadingCover(true);
        try {
            const coverUrl = await businessService.uploadCover(file);
            setEditData((prev: any) => ({ ...prev, cover_url: coverUrl }));
            setProfile((prev: any) => ({ ...prev, cover_url: coverUrl }));
            showToast("Cover image uploaded!", "success");
        } catch (error) {
            showToast("Failed to upload cover image", "error");
        } finally {
            setUploadingCover(false);
        }
    };

    const getCoverSrc = () => {
        const url = editData?.cover_url || profile?.cover_url;
        if (url && url.startsWith('/uploads')) return `${API_BASE}${url}`;
        return url || 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1600&h=400&fit=crop';
    };

    const getLogoSrc = () => {
        const url = editData?.logo_url || profile?.logo_url;
        if (url && url.startsWith('/uploads')) return `${API_BASE}${url}`;
        return url || `https://api.dicebear.com/7.x/shapes/svg?seed=${profile?.company_name || 'Business'}`;
    };

    // Reusable editable field component
    const EditableField = ({ label, field, placeholder, type = 'text' }: { label: string; field: string; placeholder: string; type?: string }) => (
        <div>
            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1 block italic">{label}</label>
            {isEditing ? (
                <input
                    type={type}
                    value={editData?.[field] || ''}
                    onChange={(e) => handleFieldChange(field, e.target.value)}
                    placeholder={placeholder}
                    className="w-full bg-background border border-border rounded-xl py-2.5 px-4 outline-none focus:border-primary transition-all text-sm font-medium"
                />
            ) : (
                <div className="text-sm font-bold italic">{profile?.[field] || placeholder}</div>
            )}
        </div>
    );

    return (
        <DashboardLayout role="business">
            <div className="space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <h1 className="text-4xl font-black italic uppercase tracking-tight">
                            Company <span className="text-primary underline">Vault</span>
                        </h1>
                        <p className="text-muted-foreground mt-2 font-medium italic">Manage your brand identity and public profile.</p>
                    </div>
                    <div className="flex gap-3">
                        {isEditing ? (
                            <>
                                <Button onClick={handleCancel} variant="outline" className="h-12 px-6 italic font-black uppercase text-xs border-white/10 gap-2">
                                    <X size={18} /> Cancel
                                </Button>
                                <Button onClick={handleSave} disabled={isSaving} className="h-12 px-8 italic font-black uppercase tracking-widest gap-2 shadow-xl shadow-primary/20">
                                    {isSaving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                                    {isSaving ? 'Saving...' : 'Save Changes'}
                                </Button>
                            </>
                        ) : (
                            <Button onClick={() => setIsEditing(true)} variant="outline" className="h-12 px-8 italic font-black uppercase text-xs border-white/10 gap-2">
                                <Edit3 size={18} /> Edit Profile
                            </Button>
                        )}
                    </div>
                </div>

                {/* Hidden file inputs */}
                <input ref={logoInputRef} type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
                <input ref={coverInputRef} type="file" accept="image/*" className="hidden" onChange={handleCoverUpload} />

                {/* Profile Banner & Identity */}
                <div className="relative">
                    <div className="h-48 md:h-64 rounded-3xl overflow-hidden border border-white/5 bg-charcoal/50 relative">
                        <img
                            src={getCoverSrc()}
                            className="w-full h-full object-cover opacity-40"
                            alt="Banner"
                        />
                        {isEditing && (
                            <div
                                className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm transition-all cursor-pointer group"
                                onClick={() => coverInputRef.current?.click()}
                            >
                                <div className="flex flex-col items-center text-white/70 group-hover:text-primary transition-colors">
                                    {uploadingCover ? (
                                        <Loader2 size={32} className="animate-spin" />
                                    ) : (
                                        <Upload size={32} />
                                    )}
                                    <span className="text-[10px] font-black uppercase tracking-widest mt-2">
                                        {uploadingCover ? 'Uploading...' : 'Change Banner'}
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="absolute -bottom-16 left-8 flex items-end gap-6">
                        <div className="relative">
                            <div className="w-32 h-32 md:w-40 md:h-40 rounded-3xl bg-secondary border-8 border-background overflow-hidden shadow-2xl">
                                <img src={getLogoSrc()} className="w-full h-full p-4" alt="Logo" />
                            </div>
                            {isEditing && (
                                <div
                                    className="absolute inset-0 rounded-3xl bg-black/60 flex items-center justify-center cursor-pointer opacity-0 hover:opacity-100 transition-opacity"
                                    onClick={() => logoInputRef.current?.click()}
                                >
                                    {uploadingLogo ? (
                                        <Loader2 size={24} className="text-primary animate-spin" />
                                    ) : (
                                        <Upload size={24} className="text-primary" />
                                    )}
                                </div>
                            )}
                            <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-primary rounded-full border-4 border-background flex items-center justify-center shadow-lg">
                                <CheckCircle2 size={16} className="text-secondary" />
                            </div>
                        </div>
                        <div className="mb-4 space-y-1">
                            {isEditing ? (
                                <>
                                    <input
                                        value={editData?.company_name || ''}
                                        onChange={(e) => handleFieldChange('company_name', e.target.value)}
                                        placeholder="Company Name"
                                        className="bg-background border border-border rounded-xl py-2 px-4 outline-none focus:border-primary transition-all text-2xl font-black italic uppercase tracking-tight w-full max-w-md"
                                    />
                                    <input
                                        value={editData?.description || ''}
                                        onChange={(e) => handleFieldChange('description', e.target.value)}
                                        placeholder="Short description"
                                        className="bg-background border border-border rounded-xl py-1.5 px-4 outline-none focus:border-primary transition-all text-sm font-medium italic w-full max-w-md mt-1"
                                    />
                                </>
                            ) : (
                                <>
                                    <h2 className="text-3xl font-black italic uppercase tracking-tight">{profile?.company_name || 'Business Profile'} <span className="text-[10px] bg-primary/20 text-primary px-2 py-0.5 rounded-full uppercase tracking-tighter not-italic ml-2 font-black">Verified Business</span></h2>
                                    <p className="text-muted-foreground font-medium italic">{profile?.description || 'Brand Identity & Performance'}</p>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-20">
                    {/* Left Column: Details */}
                    <div className="lg:col-span-2 space-y-8">
                        <Card className="bg-charcoal/50 border-white/5 p-8">
                            <h3 className="text-sm font-black italic uppercase tracking-widest text-primary mb-6 flex items-center gap-2">
                                <Building2 size={16} /> Brand Intelligence
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <EditableField label="Industry" field="industry" placeholder="General" />
                                    <EditableField label="HQ Location" field="location" placeholder="Global" />
                                    <EditableField label="Company Size" field="company_size" placeholder="Private" />
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1 block italic">Official Website</label>
                                        {isEditing ? (
                                            <input
                                                type="url"
                                                value={editData?.website || ''}
                                                onChange={(e) => handleFieldChange('website', e.target.value)}
                                                placeholder="https://yourwebsite.com"
                                                className="w-full bg-background border border-border rounded-xl py-2.5 px-4 outline-none focus:border-primary transition-all text-sm font-medium"
                                            />
                                        ) : (
                                            <div className="text-sm font-bold italic text-primary flex items-center gap-2 cursor-pointer hover:underline">
                                                {profile?.website || 'No website listed'} <ExternalLink size={14} />
                                            </div>
                                        )}
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1 block italic">Mission Statement</label>
                                        {isEditing ? (
                                            <textarea
                                                value={editData?.mission || ''}
                                                onChange={(e) => handleFieldChange('mission', e.target.value)}
                                                placeholder="What drives your brand?"
                                                rows={3}
                                                className="w-full bg-background border border-border rounded-xl py-2.5 px-4 outline-none focus:border-primary transition-all text-sm font-medium resize-none leading-relaxed"
                                            />
                                        ) : (
                                            <p className="text-xs text-muted-foreground italic leading-relaxed">
                                                {profile?.mission || 'No mission statement provided.'}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </Card>

                        {/* Asset Vault */}
                        <Card className="bg-charcoal/50 border-white/5 p-8">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-sm font-black italic uppercase tracking-widest text-primary flex items-center gap-2">
                                    <Zap size={16} /> Asset Vault
                                </h3>
                                <Button variant="ghost" size="sm" className="h-8 text-[9px] font-black uppercase tracking-widest italic hover:bg-white/5">
                                    Manage Assets
                                </Button>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                {[
                                    { name: "Brand Book 2024", type: "PDF", size: "4.2 MB" },
                                    { name: "Logo Pack (Vector)", type: "ZIP", size: "12.8 MB" },
                                    { name: "Content Guidelines", type: "DOCX", size: "1.1 MB" },
                                ].map((asset) => (
                                    <div key={asset.name} className="p-4 rounded-2xl bg-white/5 border border-white/5 group hover:border-primary/30 transition-all cursor-pointer">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-[8px] font-black uppercase bg-white/10 px-1.5 py-0.5 rounded text-muted-foreground">{asset.type}</span>
                                            <Download size={14} className="text-muted-foreground group-hover:text-primary transition-colors" />
                                        </div>
                                        <div className="text-[10px] font-black italic uppercase truncate">{asset.name}</div>
                                        <div className="text-[8px] text-muted-foreground italic mt-1">{asset.size}</div>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    </div>

                    {/* Right Column: Social & Verification */}
                    <div className="space-y-8">
                        <Card className="bg-primary/5 border-primary/20 p-8 text-center space-y-6">
                            <ShieldCheck size={48} className="mx-auto text-primary" />
                            <div>
                                <h3 className="text-xl font-bold uppercase italic tracking-tight text-primary">Trust Verified</h3>
                                <p className="text-xs text-muted-foreground mt-2 italic">{profile?.company_name || 'Business'} has completed the full identity consensus and legal audit.</p>
                            </div>
                            <div className="pt-4 border-t border-primary/10 grid grid-cols-2 gap-4">
                                <div>
                                    <div className="text-2xl font-black italic">0</div>
                                    <div className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">Campaigns</div>
                                </div>
                                <div>
                                    <div className="text-2xl font-black italic">5.0/5</div>
                                    <div className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">Rating</div>
                                </div>
                            </div>
                        </Card>

                        <Card className="bg-charcoal/50 border-white/5 p-8">
                            <h3 className="text-xs font-black italic uppercase tracking-widest text-muted-foreground mb-6">Social Pulse</h3>
                            <div className="space-y-4">
                                {[
                                    { platform: "Instagram", handle: "@felixathletics", icon: Instagram, followers: "82k", color: "text-pink-500" },
                                    { platform: "Twitter", handle: "@felix_performance", icon: Twitter, followers: "12k", color: "text-blue-400" },
                                    { platform: "YouTube", handle: "Felix Performance", icon: Youtube, followers: "450k", color: "text-red-500" },
                                ].map((social) => (
                                    <div key={social.platform} className="flex items-center justify-between group">
                                        <div className="flex items-center gap-3">
                                            <social.icon size={18} className={clsx(social.color, "group-hover:scale-110 transition-transform")} />
                                            <div>
                                                <div className="text-[10px] font-black italic uppercase">{social.platform}</div>
                                                <div className="text-[10px] text-muted-foreground italic">{social.handle}</div>
                                            </div>
                                        </div>
                                        <div className="text-[10px] font-black italic">{social.followers}</div>
                                    </div>
                                ))}
                            </div>
                            <Button variant="outline" className="w-full h-10 mt-6 text-[9px] font-black uppercase tracking-widest border-white/5 bg-white/5 hover:border-primary/30">
                                Connect Accounts
                            </Button>
                        </Card>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
