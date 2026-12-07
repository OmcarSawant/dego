"use client";

import React from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import ChatWindow from '@/components/dashboard/ChatWindow';

export default function CreatorMessagesPage() {
    return (
        <DashboardLayout role="creator">
            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Messages</h1>
                    <p className="text-muted-foreground mt-1">Chat with brands and negotiate your sponsorship deals.</p>
                </div>

                <React.Suspense fallback={<div className="h-[calc(100vh-12rem)] bg-card border border-border rounded-xl animate-pulse" />}>
                    <ChatWindow role="creator" />
                </React.Suspense>
            </div>
        </DashboardLayout>
    );
}
