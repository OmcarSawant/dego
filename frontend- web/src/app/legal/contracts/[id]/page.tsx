"use client";

import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
    FileText,
    ShieldCheck,
    PenTool,
    ArrowLeft,
    Download,
    Check,
    Clock,
    Zap,
    Lock,
    Globe
} from 'lucide-react';
import { useToast } from '@/components/ui/Toast';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { contractService, Contract } from '@/lib/services/contractService';

export default function ContractDetailPage() {
    const { showToast } = useToast();
    const params = useParams();
    const contractId = String(params?.id || '');
    const [contract, setContract] = useState<Contract | null>(null);
    const [isSigned, setIsSigned] = useState(false);
    const [isSigning, setIsSigning] = useState(false);

    React.useEffect(() => {
        if (!contractId) return;
        contractService.getContractById(contractId).then((data) => {
            if (data) {
                setContract(data);
                setIsSigned(data.status === 'signed');
            }
        }).catch(() => {});
    }, [contractId]);

    const handleSign = async () => {
        setIsSigning(true);
        try {
            if (!contractId) throw new Error('Missing contract ID');
            const updated = await contractService.signContract(contractId);
            setContract(updated);
            setIsSigned(true);
            showToast("Contract signed and hashed successfully!", "success");
        } catch (err: any) {
            showToast(err?.response?.data?.message || "Failed to sign contract", "error");
        } finally {
            setIsSigning(false);
        }
    };

    return (
        <DashboardLayout role="business">
            <div className="max-w-4xl mx-auto space-y-8 pb-12">
                <Link href="/business" className="text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors flex items-center gap-2">
                    <ArrowLeft size={14} /> Back to Dashboard
                </Link>

                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-1">
                        <div className="flex items-center gap-3">
                            <h1 className="text-4xl font-black italic tracking-tight uppercase">Influencer <span className="text-primary italic">Agreement</span></h1>
                            <span className="px-3 py-1 bg-white/5 text-muted-foreground text-[10px] font-black uppercase tracking-widest rounded-full border border-white/10">Ref: DG-882-2024</span>
                        </div>
                        <p className="text-muted-foreground font-medium italic">Master Content License & Performance Contract.</p>
                    </div>
                    {isSigned && (
                        <Button variant="outline" className="h-12 border-primary/20 text-primary italic font-black uppercase text-xs gap-2">
                            <Download size={18} /> Export PDF
                        </Button>
                    )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    {/* Contract Viewer */}
                    <div className="lg:col-span-3 space-y-6">
                        <Card className="bg-charcoal border-white/5 p-12 space-y-8 relative overflow-hidden">
                            {/* Watermark */}
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.02] pointer-events-none select-none">
                                <Globe size={600} />
                            </div>

                            <div className="flex justify-between items-start border-b border-white/5 pb-8 mb-8">
                                <div className="w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center text-primary">
                                    <ShieldCheck size={28} />
                                </div>
                                <div className="text-right">
                                    <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Contract Date</div>
                                    <div className="font-bold text-sm italic">October 24, 2024</div>
                                </div>
                            </div>

                            <div className="prose prose-invert max-w-none space-y-8">
                                <section className="space-y-4">
                                    <h3 className="text-xl font-black italic uppercase italic tracking-wider border-l-4 border-primary pl-4">1. Scope of Work</h3>
                                    <p className="text-muted-foreground text-sm italic font-medium leading-relaxed">
                                        The Creator (Felix Athletics) agrees to produce three (3) high-fidelity short-form videos featuring the Brand&apos;s &quot;Elite Pre-Workout&quot; product. Content must align with the brand&apos;s premium urban aesthetic and be delivered via the DEGO Workspace.
                                    </p>
                                </section>

                                <section className="space-y-4">
                                    <h3 className="text-xl font-black italic uppercase italic tracking-wider border-l-4 border-primary pl-4">2. Compensation & Escrow</h3>
                                    <p className="text-muted-foreground text-sm italic font-medium leading-relaxed">
                                        The total fee of $1,200 CAD will be locked in DEGO Escrow upon execution of this agreement. Payments will be released in milestones: 30% upon Script Approval, 70% upon Final Delivery.
                                    </p>
                                </section>

                                <section className="space-y-4">
                                    <h3 className="text-xl font-black italic uppercase italic tracking-wider border-l-4 border-primary pl-4">3. Content Licensing</h3>
                                    <p className="text-muted-foreground text-sm italic font-medium leading-relaxed">
                                        The Brand is granted a non-exclusive, worldwide, unlimited license to use the produced content for organic and paid social media channels for a duration of twelve (12) months.
                                    </p>
                                </section>

                                <section className="space-y-4 pt-12">
                                    <div className="h-px bg-white/5 w-full" />
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-8">
                                        <div className="space-y-4">
                                            <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Creator Signature</div>
                                            {isSigned ? (
                                                <div className="h-20 bg-primary/5 border border-primary/20 rounded-xl flex items-center justify-center italic font-black text-primary p-4 text-center">
                                                    Signed via DEGO SecureID {"\n"} (Hash: 8xf2...91z)
                                                </div>
                                            ) : (
                                                <div className="h-20 border border-dashed border-white/10 rounded-xl flex items-center justify-center text-muted-foreground text-xs italic">
                                                    Awaiting Creator Signature
                                                </div>
                                            )}
                                        </div>
                                        <div className="space-y-4">
                                            <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Brand Signature</div>
                                            {isSigned ? (
                                                <div className="h-20 bg-primary/5 border border-primary/20 rounded-xl flex items-center justify-center italic font-black text-primary p-4 text-center">
                                                    Signed by Brand Admin {"\n"} (Hash: 4ra8...x22)
                                                </div>
                                            ) : (
                                                <button
                                                    disabled={isSigning}
                                                    onClick={handleSign}
                                                    className="w-full h-20 border-2 border-primary border-dashed rounded-xl flex items-center justify-center text-primary font-black uppercase italic text-sm hover:bg-primary/5 transition-all animate-pulse"
                                                >
                                                    {isSigning ? "Hashing Agreement..." : "E-Sign Agreement Now"}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </section>
                            </div>
                        </Card>
                    </div>

                    {/* Legal Metadata */}
                    <div className="space-y-6">
                        <Card className="bg-charcoal/50 border-forest/10 p-6">
                            <h3 className="font-black italic uppercase text-xs text-primary flex items-center gap-2 mb-4">
                                <Lock size={14} /> Legal Integrity
                            </h3>
                            <div className="space-y-4">
                                <div className="space-y-1">
                                    <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Compliance Score</div>
                                    <div className="flex items-center gap-2">
                                        <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                                            <div className="h-full bg-primary w-[100%]" />
                                        </div>
                                        <span className="text-xs font-bold text-primary italic">100%</span>
                                    </div>
                                </div>
                                <p className="text-[10px] text-muted-foreground italic leading-relaxed">
                                    This contract utilizes the DEGO Standard Template v4.2, verified by legal partners in CA/US jurisdictions.
                                </p>
                            </div>
                        </Card>

                        <Card className="bg-primary text-secondary border-none p-6 shadow-xl shadow-primary/10">
                            <div className="flex items-center gap-2 mb-4">
                                <Zap size={18} fill="currentColor" />
                                <span className="text-[10px] font-black uppercase tracking-widest">Instant Activation</span>
                            </div>
                            <p className="text-xs font-black italic leading-tight">
                                Once both parties sign, the Escrow funds will be instantly authorized for the first milestone release.
                            </p>
                        </Card>

                        <div className="space-y-3">
                            {[
                                { label: 'Blockchain Receipt', icon: <Globe size={14} /> },
                                { label: 'Content License Grant', icon: <FileText size={14} /> },
                                { label: 'Revision Protocol', icon: <PenTool size={14} /> }
                            ].map(item => (
                                <div key={item.label} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5 hover:border-primary/20 transition-all cursor-default">
                                    <div className="text-primary">{item.icon}</div>
                                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{item.label}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
