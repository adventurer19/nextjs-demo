// src/lib/api/config.ts

/**
 * Get the API base URL
 */
export function getApiBaseUrl(): string {
    return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';
}

/**
 * Get the internal API base URL (for server-side requests)
 * Uses internal Docker network URL when running in Docker
 */
export function getInternalApiBaseUrl(): string {
    // Check for explicit internal API URL (set in Docker)
    if (process.env.INTERNAL_API_URL) {
        return process.env.INTERNAL_API_URL;
    }
    
    // In Docker production, use public URL
    // nginx correctly routes /api/* (except /api/auth/) to backend
    // The public URL works fine for server-side requests
    if (process.env.NODE_ENV === 'production' || process.env.DOCKER_ENV) {
        // Use public URL - nginx routes /api/register to backend correctly
        // Only /api/auth/* goes to Next.js frontend
        return getApiBaseUrl();
    }
    
    // Fallback to public URL for local development
    return getApiBaseUrl();
}

