'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore, UserRole } from '@/store/authStore';

interface ProtectedRouteProps {
    children: React.ReactNode;
    allowedRoles?: UserRole[];
}

export default function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
    const { user, isAuthenticated, _hasHydrated } = useAuthStore();
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        // Wait for hydration to finish before redirecting
        if (!_hasHydrated) return;

        // If not authenticated, redirect to login
        if (!isAuthenticated) {
            console.log('[ProtectedRoute] User not authenticated, redirecting to login');
            router.push(`/auth/login?redirect=${pathname}`);
            return;
        }

        // If authenticated but role not allowed
        if (allowedRoles && user && !allowedRoles.includes(user.role)) {
            console.log(`[ProtectedRoute] Role ${user.role} not allowed for this route`);

            // Redirect to appropriate dashboard based on their actual role
            if (user.role === 'creator') {
                router.push('/creator/');
            } else if (user.role === 'business') {
                router.push('/business/');
            } else {
                router.push('/');
            }
        }
    }, [_hasHydrated, isAuthenticated, user, allowedRoles, router, pathname]);

    // Show nothing until we've confirmed auth state from storage
    if (!_hasHydrated) return (
        <div className="h-screen w-full flex items-center justify-center bg-background">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
    );

    if (!isAuthenticated) return null;

    if (allowedRoles && user && !allowedRoles.includes(user.role)) return null;

    return <>{children}</>;
}
