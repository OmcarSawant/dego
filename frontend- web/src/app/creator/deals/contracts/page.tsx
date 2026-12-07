"use client";

import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { FileText, Download, Eye, Clock, CheckCircle2, AlertCircle, ArrowUpRight, Zap } from 'lucide-react';
import { clsx } from 'clsx';
import Link from 'next/link';

interface Contract {
    id: string;
    campaign: string;
    business: string;
    signedDate: string;
    status: 'Active' | 'Signed' | 'Draft' | 'Expired';
    value: string;
}

const MOCK_CONTRACTS: Contract[] = [];

import { creatorService } from '@/lib/services/creatorService';

export default function CreatorContractsPage() {
    const [contracts, setContracts] = useState<Contract[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    React.useEffect(() => {
        const fetchContracts = async () => {
            try {
                const data = await creatorService.getContracts();
                const mapped: Contract[] = data.map((item: any) => ({
                    id: item.id,
                    campaign: item.collaboration?.campaign?.title || 'Unknown Campaign',
                    business: item.collaboration?.campaign?.business?.company_name || 'Business Partner',
                    signedDate: item.signed_at_creator ? new Date(item.signed_at_creator).toLocaleDateString() : 'Pending',
                    status: item.status === 'signed' ? 'Active' :
                        item.status === 'pending' ? 'Draft' : 'Expired',
                    value: `$${(item.terms?.budget || 0).toLocaleString()}`
                }));
                setContracts(mapped);
            } catch (error) {
                console.error('Failed to fetch contracts', error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchContracts();
    }, []);

    const activeCount = contracts.filter(c => c.status === 'Active').length;
    const totalEarnings = contracts.filter(c => c.status === 'Active').reduce((sum, c) => sum + parseFloat(c.value.replace('$', '').replace(',', '')), 0);

    return (
        <DashboardLayout role="creator">
            <div className="space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <h1 className="text-4xl font-black italic uppercase tracking-tight">
                            Legal <span className="text-primary underline">Vault</span>
                        </h1>
                        <p className="text-muted-foreground mt-2 font-medium italic">Manage all your active and past campaign contracts.</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                        { label: 'Active Contracts', value: activeCount.toString(), icon: FileText, color: 'text-primary' },
                        { label: 'Total Value (Active)', value: `$${totalEarnings.toLocaleString()}`, icon: Zap, color: 'text-yellow-400' },
                        { label: 'Drafts', value: contracts.filter(c => c.status === 'Draft').length.toString(), icon: Clock, color: 'text-muted-foreground' },
                    ].map((stat) => (
                        <Card key={stat.label} className="bg-charcoal/50 border-white/5 p-5">
                            <stat.icon size={18} className={clsx("mb-2", stat.color)} />
                            <div className="text-2xl font-black italic">{stat.value}</div>
                            <div className="text-[9px] font-black uppercase tracking-widest text-muted-foreground mt-1">{stat.label}</div>
                        </Card>
                    ))}
                </div>

                <div className="space-y-4">
                    <h3 className="text-sm font-black italic uppercase tracking-widest text-muted-foreground ml-1">Contract Ledger</h3>
                    {isLoading ? (
                        <div className="p-12 text-center text-muted-foreground italic">Loading legal documents...</div>
                    ) : (
                        contracts.map((contract) => (
                            <Card key={contract.id} className="group hover:border-primary/20 transition-all bg-charcoal/50 border-white/5 overflow-hidden">
                                <div className="p-5 flex flex-col md:flex-row md:items-center gap-6">
                                    <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center shrink-0 group-hover:bg-primary/10 transition-colors">
                                        <FileText className="text-muted-foreground group-hover:text-primary transition-colors" size={24} />
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-3">
                                            <h4 className="font-black italic text-base uppercase tracking-tight">{contract.campaign}</h4>
                                            <span className={clsx(
                                                "px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest",
                                                contract.status === 'Active' ? "bg-primary/20 text-primary" : "bg-white/5 text-muted-foreground"
                                            )}>
                                                {contract.status}
                                            </span>
                                        </div>
                                        <p className="text-[10px] text-muted-foreground font-medium italic mt-1">
                                            ID: {contract.id.slice(0, 8).toUpperCase()} • Issued by {contract.business}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-8 flex-wrap">
                                        <div className="text-right">
                                            <div className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Signed On</div>
                                            <div className="text-xs font-bold italic">{contract.signedDate}</div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Total Value</div>
                                            <div className="text-sm font-black italic text-primary">{contract.value}</div>
                                        </div>
                                        <div className="flex gap-2">
                                            <Button size="sm" variant="ghost" className="h-9 px-4 italic font-black uppercase text-[10px] tracking-widest hover:bg-white/5 gap-2">
                                                <Eye size={14} /> View
                                            </Button>
                                            <Button size="sm" variant="outline" className="h-9 px-4 italic font-black uppercase text-[10px] tracking-widest border-white/10 hover:border-primary/30">
                                                <Download size={14} />
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        ))
                    )}
                    {!isLoading && contracts.length === 0 && (
                        <div className="p-12 text-center text-muted-foreground italic">No contracts found.</div>
                    )}
                </div>

                <Card className="bg-primary/5 border-primary/20 p-6 flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center shrink-0">
                        <AlertCircle size={18} className="text-primary" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-primary italic mb-1">Legal Pulse</p>
                        <p className="text-sm text-white/70 italic leading-relaxed">
                            Need to update contract terms for an ongoing deal? Use our <Link href="/legal/contracts/editor" className="text-primary font-bold hover:underline">Interactive Editor</Link> to propose changes.
                        </p>
                    </div>
                </Card>
            </div>
        </DashboardLayout>
    );
}
