import ProtectedRoute from '@/components/auth/ProtectedRoute';

export default function CreatorLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <ProtectedRoute allowedRoles={['creator']}>
            {children}
        </ProtectedRoute>
    );
}
