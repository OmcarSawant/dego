"use client";

import React, { useState } from 'react';
import { X, AlertTriangle, ShieldAlert, Flag, Send, CheckCircle2, Zap } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { clsx } from 'clsx';
import { useToast } from '@/components/ui/Toast';

const REPORT_REASONS = [
    'Spam or misleading',
    'Inappropriate content',
    'Abusive or harassing',
    'Intellectual property violation',
    'Fake profile / Scammer',
    'Other'
];

interface ReportModalProps {
    targetId: string;
    targetName: string;
    type: 'user' | 'campaign' | 'content';
    onClose: () => void;
}

export default function ReportModal({ targetId, targetName, type, onClose }: ReportModalProps) {
    const { showToast } = useToast();
    const [reason, setReason] = useState('');
    const [details, setDetails] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!reason) return;
        setLoading(true);

        // Simulate API call to /api/moderation/report-content or /report-user
        setTimeout(() => {
            setLoading(false);
            setSubmitted(true);
            showToast('Report submitted for moderation review.', 'success');
        }, 1500);
    };

    return (
        <div className="fixed inset-0 z-[500] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-background/80 backdrop-blur-xl animate-in fade-in duration-300" onClick={onClose} />

            <div className="relative w-full max-w-lg bg-charcoal border border-white/10 rounded-[2rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                <div className="absolute top-0 left-0 w-full h-1 bg-red-500/50" />

                {!submitted ? (
                    <form onSubmit={handleSubmit} className="p-8 space-y-6">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3 text-red-400">
                                <ShieldAlert size={24} />
                                <h3 className="text-xl font-black italic uppercase italic">Submit Report</h3>
                            </div>
                            <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full transition-colors text-muted-foreground hover:text-white">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-4 bg-red-500/5 border border-red-500/10 rounded-2xl flex items-start gap-3">
                            <AlertTriangle className="text-red-400 shrink-0" size={18} />
                            <p className="text-xs text-white/70 italic leading-relaxed">
                                You are reporting <span className="text-white font-bold">{targetName}</span>.
                                Our moderation team will investigate this {type} within 24 hours.
                            </p>
                        </div>

                        <div className="space-y-3">
                            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Reason for Report</label>
                            <div className="grid grid-cols-2 gap-2">
                                {REPORT_REASONS.map((r) => (
                                    <button
                                        key={r}
                                        type="button"
                                        onClick={() => setReason(r)}
                                        className={clsx(
                                            "px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all text-left truncate",
                                            reason === r
                                                ? "bg-red-500/20 border-red-500 text-red-400"
                                                : "bg-white/5 border-white/5 text-muted-foreground hover:border-white/20"
                                        )}
                                    >
                                        {r}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Additional Details</label>
                            <textarea
                                value={details}
                                onChange={(e) => setDetails(e.target.value)}
                                placeholder="Provide specific timestamps or links if applicable..."
                                rows={3}
                                className="w-full bg-background border border-white/10 rounded-xl p-4 text-sm outline-none focus:border-red-500/50 transition-all italic resize-none"
                            />
                        </div>

                        <div className="flex gap-3 pt-2">
                            <Button
                                type="submit"
                                disabled={!reason || loading}
                                className="flex-1 h-14 bg-red-600 hover:bg-red-700 text-white italic font-black uppercase tracking-widest gap-2 shadow-xl shadow-red-600/20"
                            >
                                {loading ? <Zap size={18} className="animate-spin" /> : <Send size={18} />}
                                {loading ? "Broadcasting..." : "Submit Report"}
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={onClose}
                                className="h-14 px-6 italic font-black uppercase text-xs border-white/10"
                            >
                                Cancel
                            </Button>
                        </div>
                    </form>
                ) : (
                    <div className="p-12 text-center space-y-6">
                        <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto shadow-[0_0_40px_rgba(34,197,94,0.1)]">
                            <CheckCircle2 size={40} className="text-green-500" />
                        </div>
                        <div className="space-y-2">
                            <h3 className="font-black italic text-2xl uppercase italic text-green-500">Report Transmitted</h3>
                            <p className="text-sm text-muted-foreground italic font-medium leading-relaxed max-w-sm mx-auto">
                                Thank you for keeping DEGO safe. Our consensus moderation layer is now investigating this {type}.
                            </p>
                        </div>
                        <Button
                            onClick={onClose}
                            className="w-full h-14 italic font-black uppercase tracking-widest shadow-xl shadow-primary/20"
                        >
                            Back to Platform
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}
