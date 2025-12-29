// src/hooks/useWishlist.ts

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { wishlistApi } from '@/lib/api/wishlist';
import type { Product } from '@/types';
import { useState, useEffect } from 'react';

/**
 * Wishlist Query Keys
 */
export const wishlistKeys = {
    all: ['wishlist'] as const,
    detail: () => [...wishlistKeys.all, 'detail'] as const,
};

/**
 * Helper function to check if user is authenticated
 * Checks for token in localStorage (client-side only)
 */
function isAuthenticated(): boolean {
    if (typeof window === 'undefined') return false;
    const token = localStorage.getItem('auth_token');
    return !!token;
}

/**
 * useWishlist Hook
 * Main hook for wishlist data and operations
 * Only makes API call if user is authenticated
 */
export function useWishlist() {
    const [hasToken, setHasToken] = useState(false);

    // Check authentication status on mount and when it changes
    useEffect(() => {
        if (typeof window === 'undefined') return;

        const checkAuth = () => {
            setHasToken(isAuthenticated());
        };

        // Check immediately
        checkAuth();

        // Listen for auth state changes
        const handleAuthChange = () => {
            checkAuth();
        };

        window.addEventListener('storage', handleAuthChange);
        window.addEventListener('auth-state-change', handleAuthChange);

        return () => {
            window.removeEventListener('storage', handleAuthChange);
            window.removeEventListener('auth-state-change', handleAuthChange);
        };
    }, []);

    const {
        data: products = [],
        isLoading,
        isError,
        error,
        refetch,
    } = useQuery({
        queryKey: wishlistKeys.detail(),
        queryFn: wishlistApi.getWishlist,
        enabled: hasToken, // Only make request if user is authenticated
        staleTime: 1000 * 60 * 5, // 5 minutes
        retry: false, // Don't retry on error
    });

    return {
        products,
        isLoading: hasToken ? isLoading : false, // Don't show loading if not authenticated
        isError,
        error,
        refetch,
    };
}

/**
 * useAddToWishlist Hook
 * Mutation for adding products to wishlist
 */
export function useAddToWishlist() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (productId: number) => wishlistApi.addToWishlist(productId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: wishlistKeys.all });
        },
        onError: (error) => {
            console.error('Failed to add to wishlist:', error);
        },
    });
}

/**
 * useRemoveFromWishlist Hook
 * Mutation for removing products from wishlist
 */
export function useRemoveFromWishlist() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (productId: number) => wishlistApi.removeFromWishlist(productId),
        onMutate: async (productId) => {
            await queryClient.cancelQueries({ queryKey: wishlistKeys.detail() });

            const previousProducts = queryClient.getQueryData<Product[]>(wishlistKeys.detail());

            // Optimistically remove product from UI
            queryClient.setQueryData<Product[]>(wishlistKeys.detail(), (old = []) =>
                old.filter((p) => p.id !== productId)
            );

            return { previousProducts };
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: wishlistKeys.all });
        },
        onError: (error, variables, context) => {
            if (context?.previousProducts) {
                queryClient.setQueryData(wishlistKeys.detail(), context.previousProducts);
            }
            console.error('Failed to remove from wishlist:', error);
        },
    });
}

/**
 * useToggleWishlist Hook
 * Mutation for toggling products in wishlist
 */
export function useToggleWishlist() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (productId: number) => wishlistApi.toggleWishlist(productId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: wishlistKeys.all });
        },
        onError: (error) => {
            console.error('Failed to toggle wishlist:', error);
        },
    });
}

