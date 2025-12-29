// src/lib/api/orders.ts

import { apiClient } from './client';
import type { Order } from '@/types/order';

interface ApiResponse<T> {
    data: T;
    message?: string;
}

/**
 * Orders API module
 * Handles order operations for authenticated users
 */
export const ordersApi = {
    /**
     * Get all orders for the current user
     * GET /api/orders
     */
    getOrders: async (): Promise<Order[]> => {
        const response = await apiClient.get<ApiResponse<Order[]>>('/orders');
        return response.data.data || [];
    },

    /**
     * Get a single order by ID or order_number
     * GET /api/orders/{id} (authenticated) or GET /api/orders/by-number/{orderNumber} (public)
     */
    getOrder: async (orderId: number | string): Promise<Order> => {
        // If it looks like an order number (starts with ORD-), use the public endpoint
        if (typeof orderId === 'string' && orderId.startsWith('ORD-')) {
            // Create a temporary axios instance without auth for public endpoint
            const axios = (await import('axios')).default;
            const response = await axios.get<ApiResponse<Order>>(
                `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'}/orders/by-number/${orderId}`,
                {
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json',
                        'Accept-Language': typeof window !== 'undefined' ? (localStorage.getItem('lang') || 'bg') : 'bg',
                    },
                }
            );
            return response.data.data;
        }
        
        // Otherwise, use the authenticated endpoint
        const response = await apiClient.get<ApiResponse<Order>>(`/orders/${orderId}`);
        return response.data.data;
    },

    /**
     * Create a new order from cart
     * POST /api/orders
     */
    createOrder: async (payload: {
        payment_method: string;
        payment_data?: Record<string, any>;
        shipping_provider: string;
        shipping_method: string;
        shipping_office_id?: string;
        shipping_office_name?: string;
        shipping_office_address?: string;
        shipping_address?: {
            city: string;
            address_line1: string;
            country?: string;
        };
        phone: string; // Always required for both logged in and guest users
        guest_name?: string; // Only for anonymous users
        guest_email?: string; // Only for anonymous users
        cart_token?: string;
        requires_invoice?: boolean;
        invoice_company_name?: string;
        invoice_tax_number?: string;
        invoice_address?: string;
        notes?: string;
        discount_total?: number;
        locale?: string; // User's language preference for emails (bg/en)
    }): Promise<Order> => {
        const response = await apiClient.post<ApiResponse<Order>>('/orders', payload);
        return response.data.data;
    },

    /**
     * Get shipping cities for a provider
     * GET /api/shipping/cities
     */
    getShippingCities: async (provider: string): Promise<string[]> => {
        const params = new URLSearchParams({ provider });
        const response = await apiClient.get<ApiResponse<string[]>>(`/shipping/cities?${params.toString()}`);
        return response.data.data || [];
    },

    /**
     * Get shipping offices for a provider
     * GET /api/shipping/offices
     */
    getShippingOffices: async (provider: string, city?: string): Promise<any[]> => {
        const params = new URLSearchParams({ provider });
        if (city) params.append('city', city);
        const response = await apiClient.get<ApiResponse<any[]>>(`/shipping/offices?${params.toString()}`);
        return response.data.data || [];
    },

    /**
     * Cancel an order
     * POST /api/orders/{id}/cancel
     */
    cancelOrder: async (orderId: number | string): Promise<Order> => {
        const response = await apiClient.post<ApiResponse<Order>>(`/orders/${orderId}/cancel`);
        return response.data.data;
    },
};

