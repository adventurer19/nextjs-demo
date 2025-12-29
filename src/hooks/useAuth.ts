'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';

export interface User {
    id: number;
    name: string | { bg?: string; en?: string };
    email: string;
    role?: string;
    orders_count?: number;
    created_at?: string;
    [key: string]: any; // Allow additional properties
}

interface UseAuthOptions {
    /**
     * Redirect to login page if user is not authenticated
     * @default false
     */
    redirectToLogin?: boolean;
    /**
     * Custom redirect path (defaults to '/login')
     * @default '/login'
     */
    redirectPath?: string;
}

/**
 * Custom hook for checking user authentication
 * Returns the current user if authenticated, null otherwise
 * 
 * @param options - Configuration options for the hook
 * @returns { user, isLoading, isAuthenticated }
 * 
 * @example
 * // Simple usage - no redirect
 * const { user, isLoading } = useAuth();
 * 
 * @example
 * // With redirect to login if not authenticated
 * const { user, isLoading } = useAuth({ redirectToLogin: true });
 */
export function useAuth(options: UseAuthOptions = {}) {
    const { redirectToLogin = false, redirectPath = '/login' } = options;
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const optionsRef = useRef({ redirectToLogin, redirectPath });
    
    // Update ref when options change
    useEffect(() => {
        optionsRef.current = { redirectToLogin, redirectPath };
    }, [redirectToLogin, redirectPath]);

    // Function to fetch user data - memoized with useCallback
    const fetchUser = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await fetch('/api/auth/me', { 
                cache: 'no-store',
                credentials: 'include' // Ensure cookies are sent
            });
            
            // Only parse JSON if response is ok
            if (!res.ok) {
                setUser(null);
                if (optionsRef.current.redirectToLogin) {
                    router.push(optionsRef.current.redirectPath);
                }
                return;
            }
            
            try {
                const data = await res.json();
                if (data.user) {
                    setUser(data.user);
                } else {
                    setUser(null);
                    // Redirect if option is enabled
                    if (optionsRef.current.redirectToLogin) {
                        router.push(optionsRef.current.redirectPath);
                    }
                }
            } catch (parseError) {
                // JSON parse error - treat as not authenticated
                if (process.env.NODE_ENV === 'development') {
                    console.warn('Failed to parse auth response:', parseError);
                }
                setUser(null);
                if (optionsRef.current.redirectToLogin) {
                    router.push(optionsRef.current.redirectPath);
                }
            }
        } catch (error) {
            // Network error or other fetch error
            if (process.env.NODE_ENV === 'development') {
                console.warn('Auth check failed:', error);
            }
            // Guest checkout is allowed - set to null
            setUser(null);
            // Redirect if option is enabled
            if (optionsRef.current.redirectToLogin) {
                router.push(optionsRef.current.redirectPath);
            }
        } finally {
            setIsLoading(false);
        }
    }, [router]);

    useEffect(() => {
        // Initial fetch
        fetchUser();
        
        // Listen for auth state changes (login, logout, etc.)
        const handleAuthStateChange = () => {
            fetchUser();
        };
        
        window.addEventListener('auth-state-change', handleAuthStateChange);
        
        // Also listen for storage changes (in case token is updated in localStorage)
        const handleStorageChange = (e: StorageEvent) => {
            if (e.key === 'auth_token' || e.key === 'user_data') {
                fetchUser();
            }
        };
        
        window.addEventListener('storage', handleStorageChange);
        
        // Cleanup
        return () => {
            window.removeEventListener('auth-state-change', handleAuthStateChange);
            window.removeEventListener('storage', handleStorageChange);
        };
    }, [fetchUser]);

    return { user, isLoading, isAuthenticated: !!user };
}

