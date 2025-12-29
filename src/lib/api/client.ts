// src/lib/api/client.ts
import axios from "axios";
import { getOrCreateCartToken } from "@/lib/cartToken";
import { getApiBaseUrl, getInternalApiBaseUrl } from "./config";

/**
 * Get the correct API base URL based on environment
 */
function getBaseURL(): string {
    if (typeof window !== 'undefined') {
        // Client-side: use public URL
        return getApiBaseUrl();
    } else {
        // Server-side: use internal URL (Docker network)
        return getInternalApiBaseUrl();
    }
}

/**
 * Axios client configuration for Laravel API
 * - Base URL comes from NEXT_PUBLIC_API_URL (client-side) or getInternalApiBaseUrl() (server-side)
 * - Adds Authorization header
 * - Adds Accept-Language and X-Cart-Token
 * - Centralized error handling
 */
export const apiClient = axios.create({
    baseURL: getBaseURL(),
    headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
    },
    withCredentials: false, // Not using Sanctum session cookies
    timeout: 15000, // 15 seconds timeout (reduced from 30 for faster failure detection)
});

/**
 * Request interceptor:
 * - Updates baseURL dynamically (important for server-side requests)
 * - Adds tokens and language settings to each request
 * - Works both client-side (from cookies/localStorage) and server-side (from cookies)
 */
apiClient.interceptors.request.use(
    async (config) => {
        // Update baseURL dynamically to handle server-side vs client-side correctly
        config.baseURL = getBaseURL();
        
        if (typeof window !== "undefined") {
            // Client-side: read from localStorage/cookies
            // Add bearer token if user is logged in
            const token = localStorage.getItem("auth_token");
            if (token) config.headers.Authorization = `Bearer ${token}`;

            // Localization (default bg)
            // Read from 'lang' key (set by LanguageContext)
            const locale = localStorage.getItem("lang") || "bg";
            config.headers["Accept-Language"] = locale;

            // Guest cart token (unique UUID) - now stored in cookies for better sync
            const cartToken = getOrCreateCartToken();
            if (cartToken) config.headers["X-Cart-Token"] = cartToken;
        } else {
            // Server-side: default to 'bg' language
            // Note: Server-side cookie reading should be handled in server components/actions
            // and passed as headers to API calls, not in axios interceptors
            config.headers["Accept-Language"] = "bg";
        }

        return config;
    },
    (error) => Promise.reject(error)
);

/**
 * Response interceptor:
 * Handles errors from Laravel API
 */
apiClient.interceptors.response.use(
    (res) => res,
    (error) => {
        const status = error.response?.status;
        const url = error.config?.url || '';
        
        // Handle network errors (no response from server)
        if (!error.response) {
            const isNetworkError = error.code === 'ERR_NETWORK' || 
                                  error.message === 'Network Error' ||
                                  error.message?.includes('network') ||
                                  error.message?.includes('fetch');
            
            if (isNetworkError && typeof window !== "undefined") {
                console.error("🌐 Network error:", {
                    message: error.message,
                    code: error.code,
                    url: error.config?.url,
                    baseURL: error.config?.baseURL
                });
                
                // Enhance error with better message for network errors
                const networkError = new Error('Network Error - Моля проверете интернет връзката си');
                (networkError as any).response = null;
                (networkError as any).isNetworkError = true;
                (networkError as any).originalError = error;
                throw networkError;
            }
        }

        // 401 → remove token and redirect to login
        // BUT: Don't redirect for wishlist and orders endpoints - they can fail silently for non-authenticated users
        // Orders endpoint allows guest checkout, so 401 might be validation error, not auth error
        if (status === 401 && typeof window !== "undefined") {
            localStorage.removeItem("auth_token");
            // Don't redirect for wishlist and orders endpoints - allow components to handle it gracefully
            if (!url.includes('/wishlist') && !url.includes('/orders') && !window.location.pathname.includes("/login")) {
                window.location.href = "/login";
            }
        }

        // Different types of errors
        if (status === 403) console.error("🚫 Forbidden");
        if (status === 404) console.error("❌ Resource not found");
        if (status === 422) {
            const data = error.response?.data || {};
            
            // Laravel validation errors format: { message: "...", errors: { field: [...] } }
            // Or custom error format: { error: { code, message, details } }
            let errorMessage = 'Validation error';
            
            // Priority 1: Check for validation errors first (most specific)
            if (data.errors && Object.keys(data.errors).length > 0) {
                // Format validation errors into readable message
                const errorKeys = Object.keys(data.errors);
                const firstError = data.errors[errorKeys[0]];
                errorMessage = Array.isArray(firstError) ? firstError[0] : String(firstError);
            } 
            // Priority 2: Check for custom error format
            else if (data.error) {
                if (typeof data.error === 'string') {
                    errorMessage = data.error;
                } else if (data.error.message) {
                    errorMessage = data.error.message;
                }
            } 
            // Priority 3: Check for generic message (least specific)
            else if (data.message) {
                errorMessage = data.message;
            }
            
            console.error(
                "⚠️ Validation error",
                errorMessage,
                data
            );
            
            // Re-throw with more user-friendly message
            const enhancedError = new Error(errorMessage);
            (enhancedError as any).response = error.response;
            (enhancedError as any).validationErrors = data.errors || {};
            throw enhancedError;
        }

        if (status === 500) {
            const backendMessage =
                error.response?.data?.message ||
                error.response?.data?.error ||
                error.message ||
                "Unknown server error";

            console.error("💥 Server error:", backendMessage);
        }

        return Promise.reject(error);
    }
);
