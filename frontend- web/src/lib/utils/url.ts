const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const API_BASE = API_URL.replace(/\/api\/?$/, '');

/**
 * Gets the full URL for an image/asset
 * Prefixes with backend base URL if it's a relative upload path
 */
export const getFullUrl = (url: string | null | undefined): string | undefined => {
    if (!url) return undefined;
    if (url.startsWith('/uploads')) {
        return `${API_BASE}${url}`;
    }
    return url;
};
