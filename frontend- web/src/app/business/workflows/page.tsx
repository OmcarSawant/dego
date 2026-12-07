"use client";

import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
    GitBranch,
    Zap,
    PlayCircle,
    ArrowRight,
    Plus,
    Settings2,
    CheckCircle2,
    DollarSign,
    Cpu,
    Trash2,
    Pause,
    Play,
    X,
    ChevronDown,
    Clock,
    Activity,
} from 'lucide-react';
import { useToast } from '@/components/ui/Toast';
import {
    workflowService,
    Workflow,
    WorkflowTrigger,
    WorkflowAction,
    WorkflowStep,
    ExecutionLog,
} from '@/lib/services/workflowService';
import { clsx } from 'clsx';

const STATUS_STYLE: Record<Workflow['status'], string> = {
    active: 'border-primary/30 bg-primary/5',
    paused: 'border-white/10 opacity-60',
    draft: 'border-blue-500/30 bg-blue-500/5',
};

const STATUS_BADGE: Record<Workflow['status'], string> = {
    active: 'text-primary bg-primary/10',
    paused: 'text-orange-400 bg-orange-400/10',
    draft: 'text-blue-400 bg-blue-400/10',
};

const STEP_STYLE: Record<WorkflowStep['status'], string> = {
    done: 'border-primary/40 bg-primary/10 text-primary',
    active: 'border-blue-400/40 bg-blue-400/10 text-blue-400 animate-pulse',
    pending: 'border-white/10 bg-white/5 text-muted-foreground',
    failed: 'border-red-500/40 bg-red-500/10 text-red-400',
};

const STEP_TYPE_ICON: Record<WorkflowStep['type'], React.ElementType> = {
    trigger: PlayCircle,
    condition: Cpu,
    action: DollarSign,
};

// ---------- Create Workflow Modal ----------
function CreateWorkflowModal({
    onClose,
    onCreate,
}: {
    onClose: () => void;
    onCreate: (name: string, trigger: WorkflowTrigger, action: WorkflowAction) => void;
}) {
    const [name, setName] = useState('');
    const [trigger, setTrigger] = useState<WorkflowTrigger>('Milestone Completed');
    const [action, setAction] = useState<WorkflowAction>('Notify Team Admin');
    const triggers = workflowService.getAvailableTriggers();
    const actions = workflowService.getAvailableActions();

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 animate-in fade-in duration-300">
            <div className="absolute inset-0 bg-background/90 backdrop-blur-xl" onClick={onClose} />
            <div className="relative w-full max-w-lg bg-charcoal border border-white/10 rounded-3xl shadow-[0_32px_120px_rgba(0,0,0,0.8)] overflow-hidden animate-in zoom-in-95 duration-500">
                <div className="p-8 border-b border-white/5 flex items-center justify-between">
                    <div>
                        <h3 className="text-2xl font-black italic uppercase">New <span className="text-primary underline">Automation</span></h3>
                        <p className="text-xs text-muted-foreground font-medium mt-1 italic">Define a trigger-action automation rule.</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full transition-colors text-muted-foreground">
                        <X size={20} />
                    </button>
                </div>

                <div className="p-8 space-y-6">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Workflow Name</label>
                        <input
                            value={name}
                            onChange={e => setName(e.target.value)}
                            placeholder="e.g. Auto-Archive Campaign"
                            className="w-full bg-background border border-white/10 rounded-xl py-4 px-4 text-sm outline-none focus:border-primary/50 transition-all italic"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-1">
                                <PlayCircle size={10} className="text-primary" /> Trigger
                            </label>
                            <div className="relative">
                                <select
                                    value={trigger}
                                    onChange={e => setTrigger(e.target.value as WorkflowTrigger)}
                                    className="w-full bg-background border border-white/10 rounded-xl py-3 px-4 text-sm outline-none appearance-none cursor-pointer focus:border-primary/50 transition-all italic text-white"
                                >
                                    {triggers.map(t => <option key={t} value={t}>{t}</option>)}
                                </select>
                                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-1">
                                <ArrowRight size={10} className="text-primary" /> Action
                            </label>
                            <div className="relative">
                                <select
                                    value={action}
                                    onChange={e => setAction(e.target.value as WorkflowAction)}
                                    className="w-full bg-background border border-white/10 rounded-xl py-3 px-4 text-sm outline-none appearance-none cursor-pointer focus:border-primary/50 transition-all italic text-white"
                                >
                                    {actions.map(a => <option key={a} value={a}>{a}</option>)}
                                </select>
                                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                            </div>
                        </div>
                    </div>

                    {/* Pipeline Preview */}
                    <div className="bg-background rounded-2xl border border-white/5 p-4 flex items-center gap-3">
                        <div className="flex-1 text-center text-[10px] font-black uppercase tracking-widest text-primary bg-primary/10 rounded-xl py-3 px-2 italic truncate">{trigger}</div>
                        <ArrowRight size={18} className="text-primary shrink-0" />
                        <div className="flex-1 text-center text-[10px] font-black uppercase tracking-widest text-muted-foreground bg-white/5 rounded-xl py-3 px-2 italic truncate">{action}</div>
                    </div>

                    <div className="flex gap-4 pt-2">
                        <Button variant="outline" className="flex-1 h-12 italic font-black uppercase text-xs border-white/10" onClick={onClose}>Cancel</Button>
                        <Button
                            className="flex-1 h-12 italic font-black uppercase tracking-widest gap-2"
                            onClick={() => name.trim() && onCreate(name, trigger, action)}
                            disabled={!name.trim()}
                        >
                            <Zap size={16} fill="currentColor" /> Create
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}

// ---------- Step Pipeline ----------
function StepPipeline({ steps }: { steps: WorkflowStep[] }) {
    return (
        <div className="flex flex-col gap-2 mt-4">
            {steps.map((step, i) => {
                const Icon = STEP_TYPE_ICON[step.type];
                return (
                    <div key={step.id} className="flex flex-col items-start">
                        <div className={clsx('w-full flex items-start gap-3 rounded-xl border p-3 transition-all', STEP_STYLE[step.status])}>
                            <Icon size={14} className="mt-0.5 shrink-0" />
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-widest">{step.label}</p>
                                <p className="text-[9px] opacity-60 italic mt-0.5">{step.detail}</p>
                            </div>
                        </div>
                        {i < steps.length - 1 && (
                            <div className="ml-5 w-0.5 h-3 bg-white/10" />
                        )}
                    </div>
                );
            })}
        </div>
    );
}

// ---------- Main Page ----------
export default function WorkflowsPage() {
    const { showToast } = useToast();
    const [workflows, setWorkflows] = useState<Workflow[]>([]);
    const [logs, setLogs] = useState<ExecutionLog[]>([]);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [expandedId, setExpandedId] = useState<number | string | null>(null);

    const refresh = async () => {
        try {
            const data = await workflowService.fetchWorkflowsData();
            setWorkflows(data.workflows);
            setLogs(data.logs);
        } catch (error) {
            console.error('Failed to load workflows', error);
        }
    };

    React.useEffect(() => {
        refresh();
    }, []);

    const handleToggle = async (id: number | string) => {
        try {
            await workflowService.toggleStatus(id);
            await refresh();
            showToast('Workflow status updated', 'info');
        } catch (err: any) {
            showToast(err?.response?.data?.message || 'Failed to update workflow', 'error');
        }
    };

    const handleRun = async (id: number | string) => {
        try {
            await workflowService.runWorkflow(id);
            await refresh();
            showToast('Workflow executed successfully!', 'success');
        } catch (err: any) {
            showToast(err?.response?.data?.message || 'Failed to run workflow', 'error');
        }
    };

    const handleDelete = async (id: number | string) => {
        try {
            await workflowService.deleteWorkflow(id);
            await refresh();
            showToast('Workflow deleted', 'info');
        } catch (err: any) {
            showToast(err?.response?.data?.message || 'Failed to delete workflow', 'error');
        }
    };

    const handleCreate = async (name: string, trigger: WorkflowTrigger, action: WorkflowAction) => {
        try {
            await workflowService.createWorkflow(name, trigger, action);
            await refresh();
            setIsCreateOpen(false);
            showToast(`Automation "${name}" created!`, 'success');
        } catch (err: any) {
            showToast(err?.response?.data?.message || 'Failed to create workflow', 'error');
        }
    };

    const activeCount = workflows.filter(w => w.status === 'active').length;
    const totalRuns = workflows.reduce((a, w) => a + w.executedToday, 0);

    return (
        <DashboardLayout role="business">
            <div className="space-y-8 pb-12">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-1">
                        <h1 className="text-4xl font-black italic tracking-tight uppercase flex items-center gap-3">
                            Workflow <span className="text-primary italic underline underline-offset-8">Orchestrator</span>
                        </h1>
                        <p className="text-muted-foreground font-medium italic">Automate your campaign lifecycle with algorithmic logic.</p>
                    </div>
                    <Button onClick={() => setIsCreateOpen(true)} className="h-14 px-8 italic font-black uppercase tracking-widest gap-2 shadow-2xl shadow-primary/20">
                        <Plus size={20} /> Create Automation
                    </Button>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4">
                    {[
                        { label: 'Active Rules', value: activeCount, icon: Zap },
                        { label: 'Runs Today', value: totalRuns, icon: Activity },
                        { label: 'Total Automations', value: workflows.length, icon: GitBranch },
                    ].map(({ label, value, icon: Icon }) => (
                        <Card key={label} className="bg-charcoal border-white/5 p-6">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                                    <Icon size={18} className="text-primary" />
                                </div>
                                <div>
                                    <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{label}</div>
                                    <div className="text-2xl font-black italic">{value}</div>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Workflows List */}
                    <div className="lg:col-span-2 space-y-4">
                        <h2 className="text-lg font-black italic uppercase flex items-center gap-2">
                            <GitBranch size={18} className="text-primary" /> Automated Instances
                        </h2>
                        {workflows.map((w) => (
                            <Card key={w.id} className={clsx('border transition-all duration-300', STATUS_STYLE[w.status])}>
                                <div className="p-6">
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 flex-wrap">
                                                <h4
                                                    className="font-black italic text-lg uppercase tracking-tight cursor-pointer hover:text-primary transition-colors"
                                                    onClick={() => setExpandedId(expandedId === w.id ? null : w.id)}
                                                >
                                                    {w.name}
                                                </h4>
                                                <span className={clsx('text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full', STATUS_BADGE[w.status])}>
                                                    {w.status}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-4 mt-2 text-[10px] text-muted-foreground font-bold uppercase tracking-widest flex-wrap">
                                                <span className="flex items-center gap-1"><PlayCircle size={10} className="text-primary" /> {w.trigger}</span>
                                                <ArrowRight size={10} />
                                                <span className="flex items-center gap-1"><ArrowRight size={10} className="text-primary" /> {w.action}</span>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2 shrink-0">
                                            <Button
                                                variant="ghost" size="icon"
                                                className="text-muted-foreground hover:text-primary"
                                                onClick={() => handleRun(w.id)}
                                                title="Run now"
                                            >
                                                <Play size={16} />
                                            </Button>
                                            <button
                                                onClick={() => handleToggle(w.id)}
                                                className={clsx(
                                                    'w-11 h-6 rounded-full relative transition-all shrink-0',
                                                    w.status === 'active' ? 'bg-primary' : 'bg-charcoal border border-white/10'
                                                )}
                                            >
                                                <div className={clsx('absolute top-1 w-4 h-4 rounded-full bg-secondary transition-all', w.status === 'active' ? 'right-1' : 'left-1')} />
                                            </button>
                                            <Button
                                                variant="ghost" size="icon"
                                                className="text-muted-foreground hover:text-destructive"
                                                onClick={() => handleDelete(w.id)}
                                            >
                                                <Trash2 size={16} />
                                            </Button>
                                        </div>
                                    </div>

                                    {expandedId === w.id && (
                                        <div className="mt-4 border-t border-white/5 pt-4 animate-in slide-in-from-top-2 duration-300">
                                            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-3">Execution Pipeline</p>
                                            <StepPipeline steps={w.steps} />
                                            <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/5">
                                                <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                                                    <Clock size={10} /> Last run: {w.lastRunAt ?? 'Never'}
                                                </div>
                                                <div className="text-[10px] text-muted-foreground font-bold">
                                                    Executed <span className="text-primary">{w.executedToday}×</span> today
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </Card>
                        ))}
                    </div>

                    {/* Execution Log */}
                    <div className="space-y-4">
                        <h2 className="text-lg font-black italic uppercase flex items-center gap-2">
                            <Activity size={18} className="text-primary" /> Execution Log
                        </h2>
                        <Card className="bg-charcoal border-white/5 divide-y divide-white/5">
                            {logs.slice(0, 6).map(log => (
                                <div key={log.id} className="p-4 flex items-start gap-3">
                                    <div className={clsx('w-2 h-2 rounded-full mt-1.5 shrink-0', log.result === 'success' ? 'bg-primary' : log.result === 'failed' ? 'bg-red-500' : 'bg-orange-400 animate-pulse')} />
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs font-bold italic truncate">{log.workflowName}</p>
                                        <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground mt-0.5">
                                            {log.result === 'success' ? '✓ Success' : log.result === 'failed' ? '✗ Failed' : '⏱ Running'} · {log.time}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </Card>

                        <Card className="bg-primary/5 border-primary/20 p-6 space-y-3">
                            <div className="flex items-center gap-2 text-primary">
                                <Zap size={16} fill="currentColor" />
                                <span className="text-[10px] font-black uppercase tracking-widest italic">DEGO AI Engine</span>
                            </div>
                            <p className="text-xs text-white/70 italic leading-relaxed">
                                Your automations have saved an estimated <span className="text-primary font-bold">4.2 hours</span> of manual work this week.
                            </p>
                        </Card>
                    </div>
                </div>
            </div>

            {isCreateOpen && (
                <CreateWorkflowModal onClose={() => setIsCreateOpen(false)} onCreate={handleCreate} />
            )}
        </DashboardLayout>
    );
}
