// src/lib/api/categories.ts
import { apiClient } from "./client";
import type { Category } from "@/types";
import { getCurrentLang } from "@/lib/getCurrentLang";

interface CategoriesResponse {
    data: Category[];
}

interface CategoryDetailResponse {
    data: {
        category: Category;
        breadcrumb: Array<{ id: number; slug: string; name: string }>;
        products: any[];
        meta: {
            pagination: {
                total: number;
                current_page: number;
                last_page: number;
            };
        };
    };
}

// Simple in-memory cache with TTL for categories
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes (categories don't change often)
const categoriesCache = new Map<string, { expiresAt: number; value: any }>();
const pendingRequests = new Map<string, Promise<any>>();

function getCached(key: string) {
    const item = categoriesCache.get(key);
    if (!item) return null;
    if (Date.now() > item.expiresAt) {
        categoriesCache.delete(key);
        return null;
    }
    return item.value;
}

function setCached(key: string, value: any, ttlMs: number = CACHE_TTL_MS) {
    categoriesCache.set(key, { expiresAt: Date.now() + ttlMs, value });
}

// Persistent cache via localStorage (best-effort)
function getPersistent(key: string) {
    if (typeof window === 'undefined') return null;
    try {
        const raw = localStorage.getItem(`categories:${key}`);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (Date.now() > parsed.expiresAt) {
            localStorage.removeItem(`categories:${key}`);
            return null;
        }
        return parsed.value;
    } catch {
        return null;
    }
}

function setPersistent(key: string, value: any, ttlMs: number = CACHE_TTL_MS) {
    if (typeof window === 'undefined') return;
    try {
        localStorage.setItem(
            `categories:${key}`,
            JSON.stringify({ expiresAt: Date.now() + ttlMs, value })
        );
    } catch {}
}

/**
 * Categories API module with caching
 */
export const categoriesApi = {
    /**
     * Get all categories (with hierarchy) - Cached
     */
    getAll: async (): Promise<Category[]> => {
        const currentLang = getCurrentLang();
        const cacheKey = `all:${currentLang}`;
        
        // Only use client-side cache
        if (typeof window !== 'undefined') {
            const cached = getCached(cacheKey) ?? getPersistent(cacheKey);
            if (cached) return cached;

            if (pendingRequests.has(cacheKey)) {
                return pendingRequests.get(cacheKey)!;
            }
        } else {
            // Server-side: check if request is already pending
            if (pendingRequests.has(cacheKey)) {
                return pendingRequests.get(cacheKey)!;
            }
        }

        const requestPromise = (async () => {
            try {
                const res = await apiClient.get<CategoriesResponse>("/categories", {
                    timeout: 10000 // 10 seconds timeout
                });
                const data = res.data?.data ?? [];
                // Only cache on client-side
                if (typeof window !== 'undefined') {
                    setCached(cacheKey, data);
                    setPersistent(cacheKey, data);
                }
                return data;
            } catch (error) {
                console.error("❌ Error fetching categories:", error);
                return [];
            } finally {
                pendingRequests.delete(cacheKey);
            }
        })();

        pendingRequests.set(cacheKey, requestPromise);
        return requestPromise;
    },

    /**
     * Get single category by slug with products - Cached
     */
    getBySlug: async (slug: string) => {
        const currentLang = getCurrentLang();
        const cacheKey = `slug:${slug}:${currentLang}`;
        const cached = getCached(cacheKey) ?? getPersistent(cacheKey);
        if (cached) return cached;

        if (pendingRequests.has(cacheKey)) {
            return pendingRequests.get(cacheKey)!;
        }

        const requestPromise = (async () => {
            try {
                const res = await apiClient.get<CategoryDetailResponse>(`/categories/${slug}`);
                const data = res.data?.data ?? null;
                if (data) {
                    setCached(cacheKey, data);
                    setPersistent(cacheKey, data);
                }
                return data;
            } catch (error) {
                console.error("❌ Error fetching category by slug:", error);
                return null;
            } finally {
                pendingRequests.delete(cacheKey);
            }
        })();

        pendingRequests.set(cacheKey, requestPromise);
        return requestPromise;
    },

    /**
     * Get active root categories (for homepage) - Cached
     */
    getFeatured: async (): Promise<Category[]> => {
        const currentLang = getCurrentLang();
        const cacheKey = `featured:${currentLang}`;
        const cached = getCached(cacheKey) ?? getPersistent(cacheKey);
        if (cached) return cached;

        const categories = await categoriesApi.getAll();
        const featured = categories.filter(cat => !cat.parent_id && cat.is_active);
        setCached(cacheKey, featured);
        setPersistent(cacheKey, featured);
        return featured;
    },

    /**
     * Get categories for menu/navigation - Cached
     */
    getMenuCategories: async (): Promise<Category[]> => {
        const currentLang = getCurrentLang();
        const cacheKey = `menu:${currentLang}`;
        const cached = getCached(cacheKey) ?? getPersistent(cacheKey);
        if (cached) return cached;

        const categories = await categoriesApi.getAll();
        const menuCategories = categories.filter(cat => cat.show_in_menu && cat.is_active);
        setCached(cacheKey, menuCategories);
        setPersistent(cacheKey, menuCategories);
        return menuCategories;
    },

    async getCategories() {
        const res = await apiClient.get('/categories');
        return res.data;
    },

    async getCategoryBySlug(slug: string) {
        const res = await apiClient.get(`/categories/${slug}`);
        return res.data;
    },
};

