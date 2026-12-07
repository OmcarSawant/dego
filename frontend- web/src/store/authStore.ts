import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '@/lib/api';

export type UserRole = 'creator' | 'business' | null;

interface User {
    id: string;
    email: string;
    name: string;
    role: UserRole;
    avatar?: string;
}

interface AuthState {
    user: User | null;
    token: string | null;
    refreshToken: string | null;
    isAuthenticated: boolean;
    _hasHydrated: boolean;
    setHasHydrated: (state: boolean) => void;
    login: (email: string, password: string) => Promise<void>;
    register: (email: string, password: string, role: UserRole, fullName?: string) => Promise<void>;
    googleLogin: (idToken: string, role?: UserRole) => Promise<void>;
    logout: () => void;
    setRole: (role: UserRole) => void;
    verifyEmail: (token: string) => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            user: null,
            token: null,
            refreshToken: null,
            isAuthenticated: false,
            _hasHydrated: false,
            setHasHydrated: (state) => set({ _hasHydrated: state }),
            googleLogin: async (idToken, role) => {
                console.log('[AuthStore] Attempting Google Login...');
                try {
                    const response = await api.post('/auth/google-login', { idToken, role });
                    console.log('[AuthStore] Google Login API success');
                    const { user, accessToken, refreshToken } = response.data.data;

                    set({
                        user,
                        token: accessToken,
                        refreshToken,
                        isAuthenticated: true
                    });
                    console.log('[AuthStore] State updated: User is authenticated via Google');
                } catch (error: any) {
                    console.error('[AuthStore] Google Login error:', error.response?.data || error.message);
                    throw error;
                }
            },
            login: async (email, password) => {
                console.log(`[AuthStore] Attempting login for: ${email}`);
                try {
                    const response = await api.post('/auth/login', { email, password });
                    console.log('[AuthStore] Login API success');
                    const { user, accessToken, refreshToken } = response.data.data;

                    set({
                        user,
                        token: accessToken,
                        refreshToken,
                        isAuthenticated: true
                    });
                    console.log('[AuthStore] State updated: User is authenticated');
                } catch (error: any) {
                    console.error('[AuthStore] Login error:', error.response?.data || error.message);
                    throw error;
                }
            },
            register: async (email, password, role, fullName) => {
                console.log(`[AuthStore] Attempting registration for: ${email}, role: ${role}`);
                try {
                    const response = await api.post('/auth/register', { email, password, role, fullName });
                    console.log('[AuthStore] Registration API success');
                    const { user, accessToken, refreshToken } = response.data.data;

                    set({
                        user,
                        token: accessToken,
                        refreshToken,
                        isAuthenticated: true
                    });
                    console.log('[AuthStore] State updated: User registered and authenticated');
                } catch (error: any) {
                    console.error('[AuthStore] Registration error:', error.response?.data || error.message);
                    throw error;
                }
            },
            logout: () => {
                console.log('[AuthStore] Logging out');
                set({ user: null, token: null, refreshToken: null, isAuthenticated: false });
            },
            verifyEmail: async (token) => {
                console.log(`[AuthStore] Attempting to verify email with token`);
                try {
                    await api.post('/auth/verify-email', { token });
                    console.log('[AuthStore] Email verified successfully');
                } catch (error: any) {
                    console.error('[AuthStore] Verify email error:', error.response?.data || error.message);
                    throw error;
                }
            },
            setRole: (role) => {
                console.log(`[AuthStore] Setting role: ${role}`);
                set((state) => ({
                    user: state.user ? { ...state.user, role } : null
                }));
            },
        }),
        {
            name: 'dego-auth-storage',
            onRehydrateStorage: () => (state) => {
                state?.setHasHydrated(true);
            },
        }
    )
);
