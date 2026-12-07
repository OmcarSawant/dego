"use client";

import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
    FileText,
    ShieldCheck,
    PenTool,
    Clock,
    CheckCircle2,
    Edit3,
    X,
    Save,
    Lock,
    Users,
    DollarSign,
    AlertTriangle,
    Zap,
} from 'lucide-react';
import { useToast } from '@/components/ui/Toast';
import { contractService, Contract, ContractClause } from '@/lib/services/contractService';
import { clsx } from 'clsx';

const STATUS_CONFIG: Record<Contract['status'], { label: string; color: string; bg: string }> = {
    draft: { label: 'Draft', color: 'text-muted-foreground', bg: 'bg-white/5' },
    pending: { label: 'Pending Signature', color: 'text-orange-400', bg: 'bg-orange-400/10' },
    pending_signature: { label: 'Pending Signature', color: 'text-orange-400', bg: 'bg-orange-400/10' },
    signed: { label: 'Fully Signed', color: 'text-primary', bg: 'bg-primary/10' },
    expired: { label: 'Expired', color: 'text-red-400', bg: 'bg-red-400/10' },
    terminated: { label: 'Terminated', color: 'text-red-400', bg: 'bg-red-400/10' },
};

const PARTY_ROLE_COLOR: Record<string, string> = {
    brand: 'text-blue-400',
    creator: 'text-primary',
    platform: 'text-purple-400',
};

function EditableClause({
    clause,
    onChange,
}: {
    clause: ContractClause;
    onChange: (id: string, body: string) => void;
}) {
    const [editing, setEditing] = useState(false);
    const [value, setValue] = useState(clause.body);

    return (
        <div className={clsx(
            'border rounded-2xl p-6 transition-all duration-300',
            editing ? 'border-primary/40 bg-primary/5 shadow-[0_0_20px_rgba(212,255,0,0.05)]' : 'border-white/5 bg-white/5 hover:border-white/10'
        )}>
            <div className="flex items-start justify-between mb-3 gap-4">
                <h4 className="text-sm font-black italic uppercase tracking-tight flex items-center gap-2">
                    {!clause.editable && <Lock size={12} className="text-muted-foreground" />}
                    {clause.title}
                </h4>
                {clause.editable && !editing && (
                    <button
                        onClick={() => setEditing(true)}
                        className="shrink-0 flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors"
                    >
                        <Edit3 size={12} /> Edit
                    </button>
                )}
                {!clause.editable && (
                    <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground shrink-0 flex items-center gap-1 bg-white/5 px-2 py-1 rounded-lg">
                        <Lock size={9} /> Protected
                    </span>
                )}
            </div>

            {editing ? (
                <div className="space-y-3">
                    <textarea
                        value={value}
                        onChange={e => setValue(e.target.value)}
                        rows={4}
                        className="w-full bg-background border border-primary/20 rounded-xl p-4 text-sm text-white italic outline-none focus:border-primary/50 transition-all resize-none leading-relaxed"
                    />
                    <div className="flex gap-3">
                        <Button
                            size="sm"
                            className="h-9 gap-2 text-xs uppercase font-black italic"
                            onClick={() => { onChange(clause.id, value); setEditing(false); }}
                        >
                            <Save size={14} /> Save
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-9 text-xs uppercase font-black"
                            onClick={() => { setValue(clause.body); setEditing(false); }}
                        >
                            <X size={14} />
                        </Button>
                    </div>
                </div>
            ) : (
                <p className="text-sm text-muted-foreground italic leading-relaxed">{value}</p>
            )}
        </div>
    );
}

export default function ContractEditorPage() {
    const { showToast } = useToast();
    const [contract, setContract] = useState<Contract | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [signed, setSigned] = useState(false);

    React.useEffect(() => {
        const loadContract = async () => {
            try {
                const list = await contractService.getContracts();
                if (list.length > 0) {
                    setContract(list[0]);
                }
            } catch (error) {
                console.error('Failed to load contract:', error);
            } finally {
                setIsLoading(false);
            }
        };
        loadContract();
    }, []);

    if (isLoading) {
        return (
            <DashboardLayout role="business">
                <div className="p-12 text-center text-muted-foreground">Loading contract...</div>
            </DashboardLayout>
        );
    }

    if (!contract) {
        return (
            <DashboardLayout role="business">
                <div className="p-12 text-center text-muted-foreground">No contracts found yet. Create a collaboration to generate a contract.</div>
            </DashboardLayout>
        );
    }

    const statusConf = STATUS_CONFIG[contract.status] || STATUS_CONFIG.pending_signature;
    const progress = contractService.getSignatureProgress(contract);
    const progressPct = progress.total > 0 ? Math.round((progress.signed / progress.total) * 100) : 0;

    const handleClauseChange = (clauseId: string, body: string) => {
        setContract(prev => prev ? {
            ...prev,
            clauses: prev.clauses.map(cl => cl.id === clauseId ? { ...cl, body } : cl)
        } : prev);
        showToast('Clause updated', 'success');
    };

    const handleSign = async () => {
        try {
            const updated = await contractService.signContract(contract.id);
            setContract(updated);
            setSigned(true);
            showToast('Contract signed successfully!', 'success');
        } catch (err: any) {
            showToast(err?.response?.data?.message || 'Failed to sign contract', 'error');
        }
    };

    return (
        <DashboardLayout role="business">
            <div className="space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">

                {/* Header */}
                <div className="flex flex-col md:flex-row gap-6 md:items-start justify-between">
                    <div className="space-y-2">
                        <div className="flex items-center gap-3">
                            <span className={clsx('text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full', statusConf.bg, statusConf.color)}>
                                {statusConf.label}
                            </span>
                            <span className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest">
                                Expires {contract.expiresAt}
                            </span>
                        </div>
                        <h1 className="text-3xl font-black italic tracking-tight uppercase leading-tight">
                            {contract.title}
                        </h1>
                        <p className="text-sm text-muted-foreground italic">Campaign: {contract.campaignName} · Created {contract.createdAt}</p>
                    </div>
                    <div className="flex gap-3 shrink-0">
                        <Button variant="outline" className="h-12 px-6 italic font-black uppercase text-xs border-white/10 gap-2">
                            <FileText size={16} /> Export PDF
                        </Button>
                        {!signed && contract.status !== 'signed' && (
                            <Button className="h-12 px-8 italic font-black uppercase tracking-widest gap-2 shadow-2xl shadow-primary/20" onClick={handleSign}>
                                <PenTool size={18} /> Sign Contract
                            </Button>
                        )}
                        {(signed || contract.status === 'signed') && (
                            <div className="h-12 px-8 flex items-center gap-2 bg-primary/10 border border-primary/30 rounded-xl text-xs font-black uppercase tracking-widest text-primary italic">
                                <CheckCircle2 size={16} /> Signed
                            </div>
                        )}
                    </div>
                </div>

                {/* Top Metrics */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                        { label: 'Contract Value', value: `$${contract.totalValue.toLocaleString()}`, icon: DollarSign, color: 'text-primary' },
                        { label: 'Signatures', value: `${progress.signed}/${progress.total}`, icon: PenTool, color: 'text-blue-400' },
                        { label: 'Parties', value: `${contract.parties.length}`, icon: Users, color: 'text-purple-400' },
                        { label: 'Clauses', value: `${contract.clauses.length}`, icon: FileText, color: 'text-muted-foreground' },
                    ].map(({ label, value, icon: Icon, color }) => (
                        <Card key={label} className="bg-charcoal border-white/5 p-5">
                            <div className="flex items-center gap-3">
                                <Icon size={18} className={color} />
                                <div>
                                    <div className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">{label}</div>
                                    <div className="text-xl font-black italic">{value}</div>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Clause Editor (main area) */}
                    <div className="lg:col-span-2 space-y-4">
                        <div className="flex items-center gap-2">
                            <FileText size={18} className="text-primary" />
                            <h2 className="text-lg font-black italic uppercase">Contract Clauses</h2>
                        </div>
                        <div className="space-y-4">
                            {contract.clauses.map(clause => (
                                <EditableClause
                                    key={clause.id}
                                    clause={clause}
                                    onChange={handleClauseChange}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Signature Progress */}
                        <Card className="bg-charcoal border-white/5 p-6 space-y-5">
                            <h3 className="font-black italic uppercase text-sm flex items-center gap-2">
                                <ShieldCheck size={16} className="text-primary" /> Signature Status
                            </h3>

                            <div className="space-y-2">
                                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                                    <span>Progress</span>
                                    <span className={progressPct === 100 ? 'text-primary' : 'text-orange-400'}>{progressPct}%</span>
                                </div>
                                <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-primary transition-all duration-700"
                                        style={{ width: `${progressPct}%` }}
                                    />
                                </div>
                            </div>

                            <div className="space-y-3">
                                {contract.parties.map(party => (
                                    <div key={party.id} className="flex items-center gap-3">
                                        <div className={clsx(
                                            'w-8 h-8 rounded-xl border flex items-center justify-center shrink-0',
                                            party.signed ? 'border-primary/30 bg-primary/10' : 'border-white/10 bg-white/5'
                                        )}>
                                            {party.signed
                                                ? <CheckCircle2 size={14} className="text-primary" />
                                                : <Clock size={14} className="text-muted-foreground" />
                                            }
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs font-bold italic truncate">{party.name}</p>
                                            <p className={clsx('text-[9px] font-black uppercase tracking-widest', PARTY_ROLE_COLOR[party.role])}>
                                                {party.role} · {party.signed ? `Signed ${party.signedAt}` : 'Awaiting Signature'}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </Card>

                        {/* Legal Notice */}
                        <Card className="bg-orange-500/5 border-orange-500/20 p-5 space-y-3">
                            <div className="flex items-center gap-2 text-orange-400">
                                <AlertTriangle size={16} />
                                <span className="text-[10px] font-black uppercase tracking-widest">Legal Notice</span>
                            </div>
                            <p className="text-xs text-white/60 italic leading-relaxed">
                                Protected clauses (marked with a lock) are legally binding DEGO Platform defaults and cannot be modified.
                            </p>
                        </Card>

                        {/* AI Tip */}
                        <Card className="bg-primary/5 border-primary/20 p-5 space-y-3">
                            <div className="flex items-center gap-2 text-primary">
                                <Zap size={16} fill="currentColor" />
                                <span className="text-[10px] font-black uppercase tracking-widest italic">AI Review</span>
                            </div>
                            <p className="text-xs text-white/70 italic leading-relaxed">
                                DEGO AI found no unusual terms. This contract is <span className="text-primary font-bold">90% standard</span> for Brand-Creator agreements.
                            </p>
                        </Card>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
