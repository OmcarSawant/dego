"use client";

import React from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import CreatorProfileClient from '@/components/creator/CreatorProfileClient';

export default function ProfilePage() {
    return (
        <DashboardLayout role="creator">
            <div className="pb-12">
                <CreatorProfileClient isDashboardView={true} />
            </div>
        </DashboardLayout>
    );
}
