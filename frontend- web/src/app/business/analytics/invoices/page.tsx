"use client";

import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
    Calendar, DollarSign, ArrowUpRight, Filter,
    Search, CreditCard, ChevronRight, Zap,
    Receipt, FileText, ExternalLink, Download, CheckCircle2
} from 'lucide-react';
import { clsx } from 'clsx';

import { useRouter } from 'next/navigation';
import { useToast } from '@/components/ui/Toast';
import { businessService } from '@/lib/services/businessService';

interface Invoice {
    id: string;
    campaign: string;
    amount: string;
    date: string;
    status: 'Paid' | 'Pending';
    method?: string;
}


export default function BusinessInvoicesPage() {
    const { showToast } = useToast();
    const router = useRouter();
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    React.useEffect(() => {
        const fetchInvoices = async () => {
            try {
                const data = await businessService.getInvoices();
                const mapped: Invoice[] = data.map((item: any) => ({
                    id: item.id,
                    campaign: item.metadata?.campaign_name || item.type.charAt(0).toUpperCase() + item.type.slice(1),
                    amount: `$${item.amount.toLocaleString()}`,
                    date: new Date(item.created_at).toLocaleDateString(),
                    status: item.status === 'completed' || item.status === 'released' ? 'Paid' : 'Pending',
                }));
                setInvoices(mapped);
            } catch (error) {
                console.error('Failed to fetch invoices', error);
                showToast("Failed to load billing history", "error");
            } finally {
                setIsLoading(false);
            }
        };
        fetchInvoices();
    }, [showToast]);

    const totalSpend = invoices
        .filter(i => i.status === 'Paid')
        .reduce((sum, i) => sum + parseFloat(i.amount.replace('$', '').replace(',', '')), 0);

    const pendingAmount = invoices
        .filter(i => i.status === 'Pending')
        .reduce((sum, i) => sum + parseFloat(i.amount.replace('$', '').replace(',', '')), 0);

    const paidCount = invoices.filter(i => i.status === 'Paid').length;

    const handleExportCSV = () => {
        showToast("Generating CSV export...", "info");

        const headers = ["Invoice ID", "Campaign", "Amount", "Date", "Status"];
        const csvContent = [
            headers.join(","),
            ...invoices.map(i => `${i.id},"${i.campaign}",${i.amount.replace('$', '').replace(',', '')},${i.date},${i.status}`)
        ].join("\n");

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", `dego_invoices_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        showToast("CSV exported successfully!", "success");
    };

    const handleDownloadPDF = (invoiceId: string) => {
        const inv = invoices.find((i) => i.id === invoiceId);
        const content = `DEGO INVOICE\nInvoice ID: ${invoiceId}\nCampaign: ${inv?.campaign || 'Campaign'}\nAmount: ${inv?.amount || '$0'}\nDate: ${inv?.date || new Date().toLocaleDateString()}\nStatus: ${inv?.status || 'Paid'}`;
        const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `dego-invoice-${invoiceId}.txt`;
        link.click();
        URL.revokeObjectURL(url);
        showToast("Invoice downloaded!", "success");
    };
    return (
        <DashboardLayout role="business">
            <div className="space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <h1 className="text-4xl font-black italic uppercase tracking-tight">
                            Billing <span className="text-primary underline">Ledger</span>
                        </h1>
                        <p className="text-muted-foreground mt-2 font-medium italic">Track all campaign spends, invoices, and payment statuses.</p>
                    </div>
                    <div className="flex gap-3">
                        <Button
                            variant="outline"
                            className="h-12 px-6 italic font-black uppercase text-xs border-white/10 gap-2"
                            onClick={handleExportCSV}
                        >
                            <Download size={16} /> Export CSV
                        </Button>
                        <Button
                            className="h-12 px-8 italic font-black uppercase tracking-widest gap-2 shadow-xl shadow-primary/20"
                            onClick={() => router.push('/business/settings?tab=billing')}
                        >
                            <CreditCard size={18} /> Payment Methods
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {[
                        { label: 'Total Spend (YTD)', value: `$${totalSpend.toLocaleString()}`, icon: DollarSign, color: 'text-primary' },
                        { label: 'Pending Payments', value: `$${pendingAmount.toLocaleString()}`, icon: Calendar, color: 'text-blue-400' },
                        { label: 'Invoices Paid', value: paidCount.toString(), icon: CheckCircle2, color: 'text-green-400' },
                        { label: 'Active Balance', value: '$2,400', icon: Zap, color: 'text-yellow-400' },
                    ].map((stat) => (
                        <Card key={stat.label} className="bg-charcoal/50 border-white/5 p-5">
                            <stat.icon size={18} className={clsx("mb-2", stat.color)} />
                            <div className="text-2xl font-black italic">{stat.value}</div>
                            <div className="text-[9px] font-black uppercase tracking-widest text-muted-foreground mt-1">{stat.label}</div>
                        </Card>
                    ))}
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                    <div className="relative flex-1">
                        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                        <input
                            placeholder="Search by Invoice ID or Campaign..."
                            className="w-full bg-charcoal/50 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm outline-none focus:border-primary/50 transition-all italic"
                        />
                    </div>
                    <Button variant="outline" className="h-11 px-4 italic font-black uppercase text-[10px] tracking-widest border-white/10 gap-2">
                        <Filter size={14} /> Filter
                    </Button>
                </div>

                <div className="space-y-4">
                    {isLoading ? (
                        <div className="p-12 text-center text-muted-foreground italic">Loading billing records...</div>
                    ) : (
                        invoices.map((invoice) => (
                            <Card key={invoice.id} className="group hover:border-primary/20 transition-all bg-charcoal/50 border-white/5 overflow-hidden">
                                <div className="p-5 flex flex-col md:flex-row md:items-center gap-6">
                                    <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center shrink-0 group-hover:bg-primary/10 transition-colors">
                                        <Receipt className="text-muted-foreground group-hover:text-primary transition-colors" size={24} />
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <h4 className="font-black italic text-base uppercase tracking-tight">{invoice.campaign}</h4>
                                        <p className="text-[10px] text-muted-foreground font-medium italic mt-1">
                                            ID: {invoice.id.slice(0, 8).toUpperCase()} • Issued on {invoice.date}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-8 flex-wrap">
                                        <div className="text-right">
                                            <div className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Status</div>
                                            <div className={clsx(
                                                "text-xs font-black italic uppercase",
                                                invoice.status === 'Paid' ? "text-primary" : "text-blue-400"
                                            )}>
                                                {invoice.status}
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Amount</div>
                                            <div className="text-sm font-black italic">{invoice.amount}</div>
                                        </div>
                                        <div className="flex gap-2">
                                            <Button size="sm" variant="ghost" className="h-9 px-4 italic font-black uppercase text-[10px] tracking-widest hover:bg-white/5 gap-2">
                                                <FileText size={14} /> Details
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                className="h-9 px-4 italic font-black uppercase text-[10px] tracking-widest border-white/10 hover:border-primary/30"
                                                onClick={() => handleDownloadPDF(invoice.id)}
                                            >
                                                <Download size={14} /> PDF
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        ))
                    )}
                    {!isLoading && invoices.length === 0 && (
                        <div className="p-12 text-center text-muted-foreground italic">No billing records found.</div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}
