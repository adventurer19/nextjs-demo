import type { Category } from '@/types';
import { CategoryCard } from '@/components/shop/CategoryCard';
import { EmptyState } from '@/components/ui/EmptyState';
import CategoriesClient from './CategoriesClient';
import { getInternalApiBaseUrl } from '@/lib/api/config';

export const metadata = {
    title: 'Категории | MAIRE ATELIER',
    description: 'Разгледайте всички категории продукти в нашия магазин',
};

/**
 * Fetch all categories from API
 */
async function getCategories(): Promise<Category[]> {
    try {
        const apiUrl = getInternalApiBaseUrl();
        const res = await fetch(`${apiUrl}/categories`, {
            next: { revalidate: 300 }, // Cache for 5 minutes
        });

        if (!res.ok) {
            throw new Error(`Failed to fetch categories: ${res.status}`);
        }

        const data = await res.json();
        
        // Only log in development or runtime, not during build
        if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined') {
            console.log('✅ Categories fetched:', data);
        }

        // API може да връща или масив, или { data: [...] }
        return Array.isArray(data) ? data : data.data ?? [];
    } catch (error) {
        // Only log errors in development or runtime, not during build
        // During build, backend is not available, which is expected
        if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined') {
            console.error('❌ Error fetching categories:', error);
        }
        return [];
    }
}

export default async function CategoriesPage() {
    const categories = await getCategories();

    // Filter categories
    const rootCategories = categories.filter((cat) => !cat.parent_id && cat.is_active);

    if (categories.length === 0) {
        return <CategoriesEmptyClient />;
    }

    return (
        <CategoriesClient
            rootCategories={rootCategories}
        />
    );
}

// Empty state component - will be handled by CategoriesClient
function CategoriesEmptyClient() {
    return (
        <CategoriesClient
            rootCategories={[]}
        />
    );
}
