"use client";

import React from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import ChatWindow from '@/components/dashboard/ChatWindow';

export default function BusinessMessagesPage() {
    return (
        <DashboardLayout role="business">
            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Communications</h1>
                    <p className="text-muted-foreground mt-1">Connect with creators and manage campaign discussions.</p>
                </div>

                <React.Suspense fallback={<div className="h-[calc(100vh-12rem)] bg-card border border-border rounded-xl animate-pulse" />}>
                    <ChatWindow role="business" />
                </React.Suspense>
            </div>
        </DashboardLayout>
    );
}
