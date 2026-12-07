"use client";

import React, { useState, useEffect, createContext, useContext } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { clsx } from 'clsx';

type ToastType = 'success' | 'error' | 'info';

interface Toast {
    id: string;
    message: string;
    type: ToastType;
}

interface ToastContextType {
    showToast: (message: string, type: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const showToast = (message: string, type: ToastType) => {
        const id = Math.random().toString(36).substring(2, 9);
        setToasts((prev) => [...prev, { id, message, type }]);
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 5000);
    };

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            <div className="fixed bottom-6 right-6 z-[200] space-y-3 pointer-events-none">
                {toasts.map((toast) => (
                    <div
                        key={toast.id}
                        className={clsx(
                            "flex items-center gap-3 px-5 py-4 rounded-xl shadow-[0_20px_40px_rgba(0,0,0,0.4)] border border-white/10 pointer-events-auto animate-in slide-in-from-right-4 duration-300",
                            toast.type === 'success' ? "bg-forest border-primary/20 text-white" :
                                toast.type === 'error' ? "bg-destructive/90 border-destructive/20 text-white" :
                                    "bg-charcoal border-white/10 text-white"
                        )}
                    >
                        {toast.type === 'success' && <CheckCircle2 className="text-primary" size={20} />}
                        {toast.type === 'error' && <AlertCircle className="text-white" size={20} />}
                        {toast.type === 'info' && <Info className="text-blue-400" size={20} />}
                        <span className="text-sm font-bold italic uppercase tracking-wider">{toast.message}</span>
                        <button
                            onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
                            className="ml-4 opacity-50 hover:opacity-100 transition-opacity"
                        >
                            <X size={16} />
                        </button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}

export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) throw new Error('useToast must be used within ToastProvider');
    return context;
};
