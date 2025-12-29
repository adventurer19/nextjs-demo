// src/lib/api/reviews.ts
import { apiClient } from "./client";
import type { Review, PaginationMeta } from "@/types";

interface ReviewsResponse {
    data: Review[];
    meta?: PaginationMeta;
}

interface CreateReviewParams {
    rating: number; // 1-5
    title?: string;
    comment?: string;
    guest_name?: string; // For guest reviews
    guest_email?: string; // For guest reviews
}

/**
 * Reviews API module for Laravel
 */
export const reviewsApi = {
    /**
     * Fetch all reviews for a product
     */
    getProductReviews: async (
        productSlug: string,
        page: number = 1
    ): Promise<ReviewsResponse> => {
        try {
            const res = await apiClient.get(`/products/${productSlug}/reviews`, {
                params: { page },
            });

            const data = res.data?.data ?? [];
            const meta = res.data?.meta ?? {
                current_page: 1,
                last_page: 1,
                per_page: 10,
                total: 0,
            };

            return { data, meta };
        } catch (error) {
            console.error("❌ Error fetching reviews:", error);
            return {
                data: [],
                meta: {
                    current_page: 1,
                    last_page: 1,
                    per_page: 10,
                    total: 0,
                },
            };
        }
    },

    /**
     * Fetch a single review by ID
     */
    getReview: async (id: number): Promise<Review | null> => {
        try {
            const res = await apiClient.get(`/reviews/${id}`);
            return res.data?.data ?? null;
        } catch (error) {
            console.error("❌ Error fetching review:", error);
            return null;
        }
    },

    /**
     * Create a new review for a product
     */
    createReview: async (
        productSlug: string,
        params: CreateReviewParams
    ): Promise<Review | null> => {
        try {
            const res = await apiClient.post(`/products/${productSlug}/reviews`, params);
            return res.data?.data ?? null;
        } catch (error: any) {
            console.error("❌ Error creating review:", error);
            throw error; // Re-throw to let component handle it
        }
    },

    /**
     * Update a review (only by owner)
     */
    updateReview: async (
        id: number,
        params: Partial<CreateReviewParams>
    ): Promise<Review | null> => {
        try {
            const res = await apiClient.put(`/reviews/${id}`, params);
            return res.data?.data ?? null;
        } catch (error) {
            console.error("❌ Error updating review:", error);
            throw error;
        }
    },

    /**
     * Delete a review (only by owner)
     */
    deleteReview: async (id: number): Promise<void> => {
        try {
            await apiClient.delete(`/reviews/${id}`);
        } catch (error) {
            console.error("❌ Error deleting review:", error);
            throw error;
        }
    },

    /**
     * Mark a review as helpful
     */
    markHelpful: async (id: number): Promise<Review | null> => {
        try {
            const res = await apiClient.post(`/reviews/${id}/helpful`);
            return res.data?.data ?? null;
        } catch (error) {
            console.error("❌ Error marking review as helpful:", error);
            throw error;
        }
    },
};



