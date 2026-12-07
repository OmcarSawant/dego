"use client";

import React from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
    Wallet,
    ArrowUpRight,
    ArrowDownLeft,
    Clock,
    ShieldCheck,
    LineChart,
    DollarSign,
    Download,
    CreditCard
} from 'lucide-react';
import { clsx } from 'clsx';
import { useToast } from '@/components/ui/Toast';

import api from '@/lib/api';

export default function WalletPage() {
    const { showToast } = useToast();
    const [taxRate, setTaxRate] = React.useState(25);
    const [filter, setFilter] = React.useState<'All' | 'Credit' | 'Escrow'>('All');
    const [transactions, setTransactions] = React.useState<any[]>([]);
    const [isLoading, setIsLoading] = React.useState(true);

    React.useEffect(() => {
        const fetchHistory = async () => {
            try {
                const response = await api.get('/payments/history');
                setTransactions(response.data.data);
            } catch (error) {
                console.error('Failed to fetch transaction history', error);
                showToast('Failed to load financial records', 'error');
            } finally {
                setIsLoading(false);
            }
        };

        fetchHistory();
    }, [showToast]);

    const netAvailable = transactions
        .filter(t => t.status === 'completed' || t.status === 'released')
        .reduce((acc, t) => acc + (t.type === 'credit' ? t.amount : -t.amount), 0);

    const escrowBalance = transactions
        .filter(t => t.status === 'locked' || t.status === 'pending')
        .reduce((acc, t) => acc + t.amount, 0);

    const totalEarned = transactions
        .filter(t => t.type === 'credit')
        .reduce((acc, t) => acc + t.amount, 0);

    const filteredTransactions = transactions.filter(tx =>
        filter === 'All' ? true : (tx.type === filter.toLowerCase())
    );

    const [isWithdrawing, setIsWithdrawing] = React.useState(false);

    const generateStatement = () => {
        const headers = ['Date,Type,Status,Amount,Description'];
        const rows = transactions.map((t: any) =>
            `${t.created_at || ''},${t.type || ''},${t.status || ''},${t.amount || 0},"${(t.description || '').replace(/"/g, '""')}"`
        );
        const csv = [...headers, ...rows].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `dego-income-statement-${new Date().toISOString().slice(0, 10)}.csv`;
        link.click();
        URL.revokeObjectURL(url);
        showToast("Income statement downloaded!", "success");
    };

    const handleWithdraw = async () => {
        if (netAvailable <= 0) {
            showToast("No available balance to withdraw", "error");
            return;
        }

        const amountStr = prompt(`Enter withdrawal amount (max $${netAvailable.toLocaleString()}):`);
        if (!amountStr) return;

        const amount = parseFloat(amountStr);
        if (isNaN(amount) || amount <= 0 || amount > netAvailable) {
            showToast("Invalid withdrawal amount", "error");
            return;
        }

        setIsWithdrawing(true);
        try {
            await api.post('/payments/withdraw', { amount });
            showToast(`Withdrawal of $${amount.toLocaleString()} requested successfully!`, "success");
            // Refresh transaction history
            const response = await api.get('/payments/history');
            setTransactions(response.data.data);
        } catch (error: any) {
            const message = error?.response?.data?.message || "Failed to process withdrawal";
            showToast(message, "error");
        } finally {
            setIsWithdrawing(false);
        }
    };

    const handleManagePayout = async () => {
        const methodType = prompt("Enter payout method type (e.g. bank_transfer, paypal, stripe):");
        if (!methodType) return;
        const details = prompt("Enter account email or last 4 digits:");
        if (!details) return;
        try {
            await api.post('/creator/wallet/add-payout-method', { type: methodType, details });
            showToast("Payout method added successfully!", "success");
        } catch (err: any) {
            showToast(err?.response?.data?.message || "Failed to add payout method", "error");
        }
    };

    return (
        <DashboardLayout role="creator">
            <div className="space-y-8 pb-12">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Financial Hub</h1>
                        <p className="text-muted-foreground mt-1">Manage your creator earnings, taxes, and verified statements.</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Button variant="outline" className="gap-2 h-12" onClick={generateStatement}>
                            <Download size={18} /> Generate Proof of Income
                        </Button>
                        <Button className="gap-2 px-8 h-12 italic font-black uppercase tracking-widest shadow-xl shadow-primary/20" onClick={handleWithdraw} disabled={isWithdrawing}>
                            <ArrowUpRight size={18} /> {isWithdrawing ? 'Processing...' : 'Withdraw'}
                        </Button>
                    </div>
                </div>

                {/* Balance Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <Card className="bg-primary text-secondary border-none shadow-[0_20px_40px_rgba(212,255,0,0.15)] overflow-hidden relative group">
                        <div className="absolute -right-4 -top-8 opacity-20 group-hover:scale-110 transition-transform duration-500">
                            <Wallet size={120} />
                        </div>
                        <CardHeader className="pb-2">
                            <CardDescription className="text-secondary/70 font-bold uppercase tracking-widest text-[10px]">Net Available</CardDescription>
                            <CardTitle className="text-3xl font-black italic">${netAvailable.toLocaleString()}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-[10px] font-black bg-secondary/10 px-2 py-1 rounded inline-block uppercase tracking-widest">
                                Instant Payout Enabled
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-charcoal border-forest/30 group">
                        <CardHeader className="pb-2">
                            <CardDescription className="text-muted-foreground font-bold uppercase tracking-widest text-[10px] flex items-center gap-2">
                                <Clock size={14} className="text-primary" /> Escrow Balance
                            </CardDescription>
                            <CardTitle className="text-3xl font-bold">${escrowBalance.toLocaleString()}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-[10px] text-primary font-black uppercase tracking-widest flex items-center gap-1">
                                <ShieldCheck size={12} /> DEGO Secured
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-charcoal border-forest/30">
                        <CardHeader className="pb-2">
                            <CardDescription className="text-muted-foreground font-bold uppercase tracking-widest text-[10px]">LTD Revenue</CardDescription>
                            <CardTitle className="text-3xl font-bold">${totalEarned.toLocaleString()}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-[10px] text-primary font-black uppercase tracking-widest flex items-center gap-1">
                                <LineChart size={12} /> Top 5% Globally
                            </div>
                        </CardContent>
                    </Card>

                    {/* Tax Estimator Card */}
                    <Card className="bg-forest/10 border-forest/30">
                        <CardHeader className="pb-2">
                            <CardDescription className="text-muted-foreground font-bold uppercase tracking-widest text-[10px]">Tax Estimate ({taxRate}%)</CardDescription>
                            <CardTitle className="text-3xl font-bold text-destructive">${(totalEarned * taxRate / 100).toLocaleString()}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <input
                                type="range"
                                min="10"
                                max="50"
                                value={taxRate}
                                onChange={(e) => setTaxRate(Number(e.target.value))}
                                className="w-full accent-primary h-1 bg-charcoal rounded-lg appearance-none cursor-pointer"
                            />
                        </CardContent>
                    </Card>
                </div>

                {/* Transactions Table */}
                <div className="space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-bold tracking-tight">Recent Transactions</h2>
                        <div className="flex items-center gap-2">
                            <Button
                                variant="ghost"
                                size="sm"
                                className={clsx("text-xs", filter === 'All' ? "text-primary" : "text-muted-foreground hover:text-primary")}
                                onClick={() => setFilter('All')}
                            >
                                All
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                className={clsx("text-xs", filter === 'Credit' ? "text-primary" : "text-muted-foreground hover:text-primary")}
                                onClick={() => setFilter('Credit')}
                            >
                                Credits
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                className={clsx("text-xs", filter === 'Escrow' ? "text-primary" : "text-muted-foreground hover:text-primary")}
                                onClick={() => setFilter('Escrow')}
                            >
                                Escrow
                            </Button>
                        </div>
                    </div>

                    <Card className="bg-charcoal border-forest/20 overflow-hidden">
                        <div className="w-full overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-white/5 bg-forest/5">
                                        <th className="p-4 text-xs font-black uppercase tracking-widest text-muted-foreground">Description</th>
                                        <th className="p-4 text-xs font-black uppercase tracking-widest text-muted-foreground">Date</th>
                                        <th className="p-4 text-xs font-black uppercase tracking-widest text-muted-foreground text-right">Amount</th>
                                        <th className="p-4 text-xs font-black uppercase tracking-widest text-muted-foreground text-center">Status</th>
                                        <th className="p-4 text-xs font-black uppercase tracking-widest text-muted-foreground">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {filteredTransactions.map((tx) => (
                                        <tr key={tx.id} className="group hover:bg-forest/5 transition-colors">
                                            <td className="p-4">
                                                <div className="flex items-center gap-3">
                                                    <div className={clsx(
                                                        "w-10 h-10 rounded-lg flex items-center justify-center border",
                                                        tx.type === 'credit' || tx.type === 'release' || tx.type === 'deposit' ? "bg-primary/20 border-primary text-primary" :
                                                            tx.type === 'escrow' ? "bg-forest/20 border-forest text-primary" : "bg-destructive/20 border-destructive text-destructive"
                                                    )}>
                                                        {tx.type === 'credit' || tx.type === 'release' || tx.type === 'deposit' ? <ArrowDownLeft size={18} /> :
                                                            tx.type === 'escrow' ? <Clock size={18} /> : <ArrowUpRight size={18} />}
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-sm group-hover:text-primary transition-colors">
                                                            {tx.metadata?.brand_name || tx.type.charAt(0).toUpperCase() + tx.type.slice(1)}
                                                        </p>
                                                        <p className="text-[10px] text-muted-foreground uppercase">{tx.type} Payment</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-4 text-sm text-muted-foreground">
                                                {new Date(tx.created_at).toLocaleDateString()}
                                            </td>
                                            <td className={clsx(
                                                "p-4 text-right font-bold",
                                                tx.type === 'debit' || tx.type === 'withdrawal' ? "text-destructive" : "text-white"
                                            )}>
                                                {tx.type === 'debit' || tx.type === 'withdrawal' ? '-' : '+'}${tx.amount.toLocaleString()}
                                            </td>
                                            <td className="p-4 text-center">
                                                <span className={clsx(
                                                    "px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border",
                                                    tx.status === 'released' || tx.status === 'completed' || tx.status === 'success' ? "bg-primary/10 border-primary/20 text-primary" :
                                                        tx.status === 'locked' || tx.status === 'funded' ? "bg-forest/20 border-forest/30 text-primary" : "bg-muted border-border text-muted-foreground"
                                                )}>
                                                    {tx.status}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                <Button variant="ghost" size="sm" className="text-[10px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                                                    Details
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                    {filteredTransactions.length === 0 && (
                                        <tr>
                                            <td colSpan={5} className="p-8 text-center text-muted-foreground italic">
                                                No transactions found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                </div>

                {/* Security Help Card */}
                <Card className="bg-primary/5 border-dashed border-primary/30 p-8 flex flex-col md:flex-row items-center gap-8">
                    <div className="w-16 h-16 rounded-2xl bg-charcoal border border-primary/20 flex items-center justify-center text-primary shrink-0">
                        <ShieldCheck size={32} />
                    </div>
                    <div className="flex-1 text-center md:text-left">
                        <h3 className="text-xl font-bold mb-1">Your payments are protected</h3>
                        <p className="text-sm text-muted-foreground">Every deal on DEGO is backed by our secure escrow system. Brands fund the deal upfront, and funds are strictly released based on your milestone delivery approvals.</p>
                    </div>
                    <Button variant="outline" className="shrink-0 gap-2" onClick={handleManagePayout}>
                        <CreditCard size={18} /> Manage Payout Method
                    </Button>
                </Card>
            </div>
        </DashboardLayout>
    );
}
