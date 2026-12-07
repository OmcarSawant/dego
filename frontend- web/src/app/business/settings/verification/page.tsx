"use client";

import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
    ShieldCheck, Upload, FileText, CheckCircle2,
    AlertCircle, Info, Scan, BadgeCheck, Clock,
    Zap, Lock, RefreshCw
} from 'lucide-react';
import { useToast } from '@/components/ui/Toast';
import { clsx } from 'clsx';
import api from '@/lib/api';

type VerificationStatus = 'unverified' | 'pending' | 'verified' | 'rejected';

export default function VerificationPage({ role = 'business' }: { role?: 'creator' | 'business' }) {
    const { showToast } = useToast();
    const [status, setStatus] = useState<VerificationStatus>('unverified');
    const [uploading, setUploading] = useState(false);

    React.useEffect(() => {
        api.get('/verification/kyc-status').then((res) => {
            const kycStatus = res.data?.data?.status || res.data?.data?.verification_status;
            if (kycStatus) setStatus(kycStatus);
        }).catch(() => {});
    }, []);

    const handleUpload = async () => {
        const documentUrl = prompt('Enter verification document URL or ID reference:');
        if (!documentUrl) return;
        setUploading(true);
        try {
            await api.post('/verification/kyc-submit', { documentType: 'identity', documentUrl });
            setStatus('pending');
            showToast('KYC documents submitted for review.', 'success');
        } catch (err: any) {
            showToast(err?.response?.data?.message || 'Failed to submit KYC documents', 'error');
        } finally {
            setUploading(false);
        }
    };

    return (
        <DashboardLayout role={role}>
            <div className="space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div>
                    <h1 className="text-4xl font-black italic uppercase tracking-tight">
                        Identity <span className="text-primary underline">Consensus</span>
                    </h1>
                    <p className="text-muted-foreground mt-2 font-medium italic">Establishing trust through multi-layer KYC verification.</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Status Tracker */}
                    <div className="lg:col-span-2 space-y-6">
                        <Card className="bg-charcoal/50 border-white/5 p-8">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                                <div className="space-y-1">
                                    <h3 className="text-xl font-black italic uppercase">Verification Status</h3>
                                    <p className="text-sm text-muted-foreground italic font-medium">Step 1: Document Authentication</p>
                                </div>
                                <div className={clsx(
                                    "px-6 py-2 rounded-full border text-xs font-black uppercase tracking-widest italic",
                                    status === 'verified' ? "bg-primary/20 border-primary text-primary" :
                                        status === 'pending' ? "bg-blue-400/20 border-blue-400 text-blue-400" :
                                            "bg-white/5 border-white/10 text-muted-foreground"
                                )}>
                                    {status}
                                </div>
                            </div>

                            {status === 'unverified' && (
                                <div className="space-y-6">
                                    <div className="p-6 border-2 border-dashed border-white/10 rounded-3xl text-center space-y-4 hover:border-primary/50 transition-colors group cursor-pointer bg-white/[0.02]">
                                        <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mx-auto group-hover:bg-primary/10 transition-colors">
                                            <Upload className="text-muted-foreground group-hover:text-primary transition-colors" size={32} />
                                        </div>
                                        <div className="space-y-1">
                                            <h4 className="font-black italic text-lg uppercase">Upload ID / Passport</h4>
                                            <p className="text-xs text-muted-foreground italic">Drag and drop or click to browse files (JPEG, PNG, PDF up to 10MB)</p>
                                        </div>
                                        <input type="file" className="hidden" />
                                    </div>
                                    <Button
                                        onClick={handleUpload}
                                        disabled={uploading}
                                        className="w-full h-14 italic font-black uppercase tracking-widest gap-2 shadow-xl shadow-primary/20"
                                    >
                                        {uploading ? <RefreshCw className="animate-spin" size={18} /> : <Scan size={18} />}
                                        {uploading ? "Analyzing Identity..." : "Submit for Verification"}
                                    </Button>
                                </div>
                            )}

                            {status === 'pending' && (
                                <div className="space-y-6 py-12 text-center">
                                    <div className="w-20 h-20 bg-blue-400/10 rounded-full flex items-center justify-center mx-auto animate-pulse">
                                        <Clock size={40} className="text-blue-400" />
                                    </div>
                                    <div className="space-y-2">
                                        <h3 className="font-black italic text-2xl uppercase italic text-blue-400">Analysis In Progress</h3>
                                        <p className="text-sm text-muted-foreground italic font-medium max-w-md mx-auto leading-relaxed">
                                            Our AI consensus layer is currently cross-referencing your credentials. This typically takes <span className="text-white font-bold">2-4 business hours</span>.
                                        </p>
                                    </div>
                                </div>
                            )}

                            {status === 'verified' && (
                                <div className="space-y-6 py-12 text-center">
                                    <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto shadow-[0_0_50px_rgba(212,255,0,0.15)]">
                                        <ShieldCheck size={48} className="text-primary" />
                                    </div>
                                    <div className="space-y-2">
                                        <h3 className="font-black italic text-2xl uppercase italic text-primary">Identity Verified</h3>
                                        <p className="text-sm text-muted-foreground italic font-medium max-w-md mx-auto leading-relaxed">
                                            You are now a <span className="text-primary font-bold">Verified {role === 'creator' ? 'Creator' : 'Brand'}</span> in the DEGO ecosystem. Priority deal access is unlocked.
                                        </p>
                                    </div>
                                </div>
                            )}
                        </Card>

                        {/* Why Verify? */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {[
                                { title: 'High-Value Deals', desc: 'Verified status is required for campaigns exceeding $5,000 budget.', icon: BadgeCheck },
                                { title: 'Faster Payouts', desc: 'Verified accounts bypass standard 48h settlement waiting periods.', icon: Zap },
                            ].map((item) => (
                                <Card key={item.title} className="bg-charcoal/30 border-white/5 p-6 space-y-3">
                                    <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                                        <item.icon size={20} />
                                    </div>
                                    <h4 className="font-black italic uppercase text-sm">{item.title}</h4>
                                    <p className="text-xs text-muted-foreground italic leading-relaxed">{item.desc}</p>
                                </Card>
                            ))}
                        </div>
                    </div>

                    {/* Requirements Panel */}
                    <div className="space-y-6">
                        <Card className="bg-charcoal/50 border-white/5 p-6 space-y-6">
                            <h3 className="font-black italic uppercase text-sm flex items-center gap-2">
                                <Info size={16} className="text-primary" /> Requirements
                            </h3>
                            <div className="space-y-4">
                                {[
                                    { label: 'Official Identity Document', sub: 'Passport, National ID or Driver License' },
                                    { label: 'Clear Portrait (Selfie)', sub: 'Taken in good lighting, no filters or hats' },
                                    { label: 'Proof of Address', sub: 'Utility bill or bank statement (Business only)' },
                                ].map((req, i) => (
                                    <div key={i} className="flex gap-4 p-3 rounded-xl hover:bg-white/5 transition-colors">
                                        <div className="w-6 h-6 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[10px] font-black italic shrink-0">
                                            0{i + 1}
                                        </div>
                                        <div className="space-y-0.5">
                                            <p className="text-[10px] font-black uppercase tracking-widest italic">{req.label}</p>
                                            <p className="text-[9px] text-muted-foreground font-medium italic">{req.sub}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </Card>

                        <Card className="bg-primary/5 border-primary/20 p-5 space-y-3">
                            <div className="flex items-center gap-2 text-primary font-black italic text-[10px] uppercase tracking-widest">
                                <Lock size={12} fill="currentColor" /> SSL Encrypted
                            </div>
                            <p className="text-[10px] text-white/70 italic leading-relaxed">
                                Your data is protected by bank-level AES-256 encryption. We <span className="text-primary font-bold line-through group-hover:no-underline">do not share</span> your documents with third parties without consent.
                            </p>
                        </Card>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
