"use client";

import React, { useState, useEffect } from 'react';
import { X, Check, Search, Calendar, DollarSign, Users } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { businessService, Campaign } from '@/lib/services/businessService';
import { useToast } from '@/components/ui/Toast';

interface InviteModalProps {
    creatorId: string;
    creatorName: string;
    onClose: () => void;
}

export default function InviteModal({ creatorId, creatorName, onClose }: InviteModalProps) {
    const [campaigns, setCampaigns] = useState<Campaign[]>([]);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSending, setIsSending] = useState(false);
    const { showToast } = useToast();

    useEffect(() => {
        const loadCampaigns = async () => {
            try {
                const data = await businessService.getCampaigns();
                // Match the 'live' status from backend
                setCampaigns(data.filter(c => c.status === 'live' || c.status === 'active'));
            } catch (error) {
                showToast("Failed to load campaigns", "error");
            } finally {
                setIsLoading(false);
            }
        };
        loadCampaigns();
    }, [showToast]);

    const handleInvite = async () => {
        if (!selectedId) return;

        setIsSending(true);
        try {
            await businessService.inviteCreator(selectedId, creatorId);
            showToast(`Invitation sent to ${creatorName}!`, "success");
            onClose();
        } catch (error) {
            showToast("Failed to send invitation", "error");
        } finally {
            setIsSending(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 animate-in fade-in duration-300">
            <div
                className="absolute inset-0 bg-background/80 backdrop-blur-sm"
                onClick={onClose}
            />

            <Card className="relative w-full max-w-2xl bg-charcoal border-white/10 shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">
                <div className="p-6 border-b border-white/5 flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-bold uppercase italic tracking-tight">Invite <span className="text-primary">{creatorName}</span></h2>
                        <p className="text-sm text-muted-foreground">Select a campaign to send an invitation</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-white/5 rounded-full transition-colors text-muted-foreground hover:text-white"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 max-h-[60vh] space-y-4">
                    {isLoading ? (
                        <div className="space-y-4">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="h-24 bg-white/5 rounded-xl animate-pulse" />
                            ))}
                        </div>
                    ) : campaigns.length === 0 ? (
                        <div className="text-center py-12 space-y-4">
                            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto">
                                <Search size={24} className="text-muted-foreground" />
                            </div>
                            <p className="text-muted-foreground">No active campaigns found.</p>
                            <Button variant="outline" size="sm">Create New Campaign</Button>
                        </div>
                    ) : (
                        campaigns.map((campaign) => (
                            <div
                                key={campaign.id}
                                onClick={() => setSelectedId(campaign.id)}
                                className={`p-4 rounded-xl border transition-all cursor-pointer group ${selectedId === campaign.id
                                    ? "bg-primary/10 border-primary ring-1 ring-primary"
                                    : "bg-white/5 border-white/10 hover:border-primary/50"
                                    }`}
                            >
                                <div className="flex items-center justify-between mb-3">
                                    <h3 className="font-bold text-lg group-hover:text-primary transition-colors">{campaign.title}</h3>
                                    {selectedId === campaign.id && (
                                        <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                                            <Check size={14} className="text-secondary" />
                                        </div>
                                    )}
                                </div>

                                <div className="grid grid-cols-3 gap-4 text-[10px] font-black uppercase tracking-wider text-muted-foreground">
                                    <div className="flex items-center gap-2">
                                        <DollarSign size={12} className="text-primary" />
                                        ${campaign.budget?.toLocaleString() || '0'}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Users size={12} className="text-primary" />
                                        {campaign.applicants} Applicants
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Calendar size={12} className="text-primary" />
                                        {campaign.deadline}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <div className="p-6 border-t border-white/5 bg-black/20 flex gap-4">
                    <Button variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
                    <Button
                        className="flex-1 italic font-black uppercase tracking-widest"
                        disabled={!selectedId || isSending}
                        onClick={handleInvite}
                    >
                        {isSending ? "Sending..." : "Send Invite"}
                    </Button>
                </div>
            </Card>
        </div>
    );
}
