import { MetadataRoute } from 'next';
import { getInternalApiBaseUrl } from '@/lib/api/config';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://maire-atelier.com';

interface Product {
    slug: string;
    updated_at?: string;
}

interface Category {
    slug: string;
    updated_at?: string;
}

interface Collection {
    slug: string;
    updated_at?: string;
}

async function getProducts(): Promise<Product[]> {
    try {
        const apiUrl = getInternalApiBaseUrl();
        const response = await fetch(`${apiUrl}/products?per_page=1000`, {
            next: { revalidate: 3600 }, // Revalidate every hour
            headers: {
                'Accept': 'application/json',
            },
        });

        if (!response.ok) {
            return [];
        }

        const data = await response.json();
        const products = data.data || data || [];
        
        return products.map((product: { slug: string; updated_at?: string; created_at?: string }) => ({
            slug: product.slug,
            updated_at: product.updated_at || product.created_at,
        }));
    } catch (error) {
        console.error('Error fetching products for sitemap:', error);
        return [];
    }
}

async function getCategories(): Promise<Category[]> {
    try {
        const apiUrl = getInternalApiBaseUrl();
        const response = await fetch(`${apiUrl}/categories`, {
            next: { revalidate: 3600 }, // Revalidate every hour
            headers: {
                'Accept': 'application/json',
            },
        });

        if (!response.ok) {
            return [];
        }

        const data = await response.json();
        const categories = data.data || data || [];
        
        return categories
            .filter((cat: { is_active?: boolean }) => cat.is_active)
            .map((category: { slug: string; updated_at?: string; created_at?: string }) => ({
                slug: category.slug,
                updated_at: category.updated_at || category.created_at,
            }));
    } catch (error) {
        console.error('Error fetching categories for sitemap:', error);
        return [];
    }
}

async function getCollections(): Promise<Collection[]> {
    try {
        const apiUrl = getInternalApiBaseUrl();
        const response = await fetch(`${apiUrl}/collections?per_page=100`, {
            next: { revalidate: 3600 }, // Revalidate every hour
            headers: {
                'Accept': 'application/json',
            },
        });

        if (!response.ok) {
            return [];
        }

        const data = await response.json();
        const collections = data.data || data || [];
        
        return collections.map((collection: { slug: string; updated_at?: string; created_at?: string }) => ({
            slug: collection.slug,
            updated_at: collection.updated_at || collection.created_at,
        }));
    } catch (error) {
        console.error('Error fetching collections for sitemap:', error);
        return [];
    }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    // Static pages
    const staticPages = [
        {
            url: BASE_URL,
            lastModified: new Date(),
            changeFrequency: 'daily' as const,
            priority: 1.0,
        },
        {
            url: `${BASE_URL}/products`,
            lastModified: new Date(),
            changeFrequency: 'daily' as const,
            priority: 0.9,
        },
        {
            url: `${BASE_URL}/categories`,
            lastModified: new Date(),
            changeFrequency: 'weekly' as const,
            priority: 0.8,
        },
        {
            url: `${BASE_URL}/collections`,
            lastModified: new Date(),
            changeFrequency: 'weekly' as const,
            priority: 0.8,
        },
        {
            url: `${BASE_URL}/about`,
            lastModified: new Date(),
            changeFrequency: 'monthly' as const,
            priority: 0.7,
        },
        {
            url: `${BASE_URL}/contact`,
            lastModified: new Date(),
            changeFrequency: 'monthly' as const,
            priority: 0.7,
        },
        {
            url: `${BASE_URL}/faq`,
            lastModified: new Date(),
            changeFrequency: 'monthly' as const,
            priority: 0.6,
        },
        {
            url: `${BASE_URL}/size-guide`,
            lastModified: new Date(),
            changeFrequency: 'monthly' as const,
            priority: 0.6,
        },
        {
            url: `${BASE_URL}/shipping`,
            lastModified: new Date(),
            changeFrequency: 'monthly' as const,
            priority: 0.5,
        },
        {
            url: `${BASE_URL}/returns`,
            lastModified: new Date(),
            changeFrequency: 'monthly' as const,
            priority: 0.5,
        },
        {
            url: `${BASE_URL}/terms`,
            lastModified: new Date(),
            changeFrequency: 'yearly' as const,
            priority: 0.4,
        },
        {
            url: `${BASE_URL}/privacy`,
            lastModified: new Date(),
            changeFrequency: 'yearly' as const,
            priority: 0.4,
        },
    ];

    // Dynamic pages from API
    const [products, categories, collections] = await Promise.all([
        getProducts(),
        getCategories(),
        getCollections(),
    ]);

    const productPages = products.map((product) => ({
        url: `${BASE_URL}/products/${product.slug}`,
        lastModified: product.updated_at ? new Date(product.updated_at) : new Date(),
        changeFrequency: 'weekly' as const,
        priority: 0.8,
    }));

    const categoryPages = categories.map((category) => ({
        url: `${BASE_URL}/categories/${category.slug}`,
        lastModified: category.updated_at ? new Date(category.updated_at) : new Date(),
        changeFrequency: 'weekly' as const,
        priority: 0.7,
    }));

    const collectionPages = collections.map((collection) => ({
        url: `${BASE_URL}/collections/${collection.slug}`,
        lastModified: collection.updated_at ? new Date(collection.updated_at) : new Date(),
        changeFrequency: 'weekly' as const,
        priority: 0.7,
    }));

    return [
        ...staticPages,
        ...productPages,
        ...categoryPages,
        ...collectionPages,
    ];
}

