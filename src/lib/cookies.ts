/**
 * Cookie utility functions for client-side and server-side usage
 * Provides a unified API for reading and writing cookies
 */

/**
 * Client-side: Get a cookie value by name
 */
export function getCookie(name: string): string | null {
    if (typeof window === 'undefined') return null;
    
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    
    if (parts.length === 2) {
        return parts.pop()?.split(';').shift() || null;
    }
    
    return null;
}

/**
 * Client-side: Set a cookie
 */
export function setCookie(
    name: string,
    value: string,
    options: {
        maxAge?: number; // in seconds
        path?: string;
        sameSite?: 'strict' | 'lax' | 'none';
        secure?: boolean;
    } = {}
): void {
    if (typeof window === 'undefined') return;
    
    const {
        maxAge = 60 * 60 * 24 * 365, // 1 year default
        path = '/',
        sameSite = 'lax',
        secure = typeof window !== 'undefined' && window.location.protocol === 'https:',
    } = options;
    
    let cookieString = `${name}=${value}; path=${path}; max-age=${maxAge}; SameSite=${sameSite}`;
    
    // Only set Secure flag if we're actually on HTTPS
    if (secure && typeof window !== 'undefined' && window.location.protocol === 'https:') {
        cookieString += '; Secure';
    }
    
    document.cookie = cookieString;
}

/**
 * Client-side: Delete a cookie
 */
export function deleteCookie(name: string, path: string = '/'): void {
    if (typeof window === 'undefined') return;
    
    document.cookie = `${name}=; path=${path}; max-age=0; SameSite=Lax`;
}

/**
 * Server-side: Get a cookie value by name
 * Use this in server components, API routes, etc.
 */
export async function getCookieFromServer(name: string): Promise<string | null> {
    if (typeof window !== 'undefined') {
        // Client-side: use client function
        return getCookie(name);
    }
    
    try {
        const { cookies } = await import('next/headers');
        const cookieStore = await cookies();
        const cookie = cookieStore.get(name);
        return cookie?.value || null;
    } catch (error) {
        console.warn(`Failed to read cookie ${name}:`, error);
        return null;
    }
}

/**
 * Check if user has accepted cookies (necessary cookies are always accepted)
 * Returns true if cookie_consent exists, false otherwise
 */
export function hasCookieConsent(): boolean {
    if (typeof window === 'undefined') return false;
    
    const consent = getCookie('cookie_consent');
    if (!consent) {
        // Fallback to localStorage for migration
        const localStorageConsent = localStorage.getItem('cookie_consent');
        return !!localStorageConsent;
    }
    
    try {
        const preferences = JSON.parse(consent);
        // At minimum, necessary cookies should be accepted
        return preferences?.necessary === true;
    } catch {
        // If parsing fails, consider it as accepted (necessary cookies)
        return true;
    }
}

/**
 * Get cookie consent preferences
 * Returns the preferences object or null if not set
 */
export function getCookieConsentPreferences(): {
    necessary: boolean;
    analytics: boolean;
    marketing: boolean;
} | null {
    if (typeof window === 'undefined') return null;
    
    const consent = getCookie('cookie_consent');
    if (!consent) {
        // Fallback to localStorage for migration
        const localStorageConsent = localStorage.getItem('cookie_consent');
        if (localStorageConsent) {
            try {
                return JSON.parse(localStorageConsent);
            } catch {
                return null;
            }
        }
        return null;
    }
    
    try {
        return JSON.parse(consent);
    } catch {
        return null;
    }
}

