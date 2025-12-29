import { v4 as uuidv4 } from 'uuid';
import { getCookie, setCookie } from './cookies';

/**
 * Get or create cart token for guest users
 * Uses cookies instead of localStorage for better cross-tab synchronization
 * and mobile device compatibility
 */
export function getOrCreateCartToken(): string {
    if (typeof window === 'undefined') return '';

    // Try to get from cookie first
    let token = getCookie('cart_token');
    
    // Fallback to localStorage for migration (remove after some time)
    if (!token) {
        token = localStorage.getItem('cart_token');
        if (token) {
            // Migrate from localStorage to cookie
            setCookie('cart_token', token, {
                maxAge: 60 * 60 * 24 * 365, // 1 year
                path: '/',
                sameSite: 'lax',
            });
            // Remove from localStorage after migration
            localStorage.removeItem('cart_token');
        }
    }
    
    // Create new token if doesn't exist
    if (!token) {
        token = uuidv4();
        setCookie('cart_token', token, {
            maxAge: 60 * 60 * 24 * 365, // 1 year
            path: '/',
            sameSite: 'lax',
        });
    }

    return token;
}
