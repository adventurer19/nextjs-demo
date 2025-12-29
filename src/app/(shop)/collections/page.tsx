// src/app/(shop)/collections/page.tsx

import CollectionsClient from './CollectionsClient';
import { getInternalApiBaseUrl } from '@/lib/api/config';

export const metadata = {
    title: 'Collections | MAIRE ATELIER',
    description: 'Browse our fashion collections',
};

/**
 * Fetch all collections from API
 */
async function getCollections() {
    try {
        const apiUrl = getInternalApiBaseUrl();
        const res = await fetch(`${apiUrl}/collections?per_page=50`, {
            next: { revalidate: 300 }, // Cache for 5 minutes
        });

        if (!res.ok) {
            throw new Error(`Failed to fetch collections: ${res.status}`);
        }

        const data = await res.json();
        
        // Handle paginated or direct array response
        if (data.data && Array.isArray(data.data)) {
            return {
                collections: data.data,
                meta: data.meta,
            };
        }

        return {
            collections: [],
            meta: undefined,
        };
    } catch (error) {
        // Only log errors in development or runtime, not during build
        // During build, backend is not available, which is expected
        if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined') {
            console.error('❌ Error fetching collections:', error);
        }
        return {
            collections: [],
            meta: undefined,
        };
    }
}

export default async function CollectionsPage() {
    const { collections } = await getCollections();

    return <CollectionsClient collections={collections} />;
}

