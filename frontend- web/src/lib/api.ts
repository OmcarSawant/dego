import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Track refresh state to prevent multiple concurrent refresh attempts
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: any) => void;
}> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else {
      resolve(token!);
    }
  });
  failedQueue = [];
};

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    console.log(`[Frontend API] Request: ${config.method?.toUpperCase()} ${config.url}`);
    if (typeof window !== 'undefined') {
      const authData = localStorage.getItem('dego-auth-storage');
      if (authData) {
        try {
          const { state } = JSON.parse(authData);
          if (state.token) {
            config.headers.Authorization = `Bearer ${state.token}`;
          }
        } catch (e) {
          console.error('[Frontend API] Error parsing auth storage', e);
        }
      }
    }
    return config;
  },
  (error) => {
    console.error('[Frontend API] Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor with automatic token refresh
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Only attempt refresh on 401 errors that haven't been retried yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      // Don't try to refresh on auth endpoints (login, register, refresh itself)
      const isAuthEndpoint = originalRequest.url?.includes('/auth/');
      if (isAuthEndpoint) {
        console.warn('[Frontend API] 401 on auth endpoint - logging out');
        import('@/store/authStore').then(({ useAuthStore }) => {
          useAuthStore.getState().logout();
        }).catch(() => {
          if (typeof window !== 'undefined') {
            localStorage.removeItem('dego-auth-storage');
            window.location.href = '/auth/login';
          }
        });
        return Promise.reject(error);
      }

      if (isRefreshing) {
        // If already refreshing, queue this request
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        }).catch((err) => {
          return Promise.reject(err);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // Get the refresh token from localStorage
        const authData = localStorage.getItem('dego-auth-storage');
        if (!authData) throw new Error('No auth data');

        const { state } = JSON.parse(authData);
        if (!state.refreshToken) throw new Error('No refresh token');

        console.log('[Frontend API] Attempting token refresh...');

        // Call the refresh endpoint directly (bypass interceptor)
        const refreshResponse = await axios.post(
          `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/auth/refresh-token`,
          { refreshToken: state.refreshToken }
        );

        const { accessToken, refreshToken: newRefreshToken } = refreshResponse.data.data;
        console.log('[Frontend API] Token refreshed successfully');

        // Update the auth store with new tokens
        const { useAuthStore } = await import('@/store/authStore');
        useAuthStore.setState({
          token: accessToken,
          refreshToken: newRefreshToken,
        });

        // Process queued requests with new token
        processQueue(null, accessToken);

        // Retry the original request with new token
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        console.warn('[Frontend API] Token refresh failed - logging out');
        processQueue(refreshError, null);

        // Refresh failed, actually log out
        import('@/store/authStore').then(({ useAuthStore }) => {
          useAuthStore.getState().logout();
        }).catch(() => {
          if (typeof window !== 'undefined') {
            localStorage.removeItem('dego-auth-storage');
            window.location.href = '/auth/login';
          }
        });

        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    console.error(`[Frontend API] Response Error: ${error.config?.url}`, error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export default api;
