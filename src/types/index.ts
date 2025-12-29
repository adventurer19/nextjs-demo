// src/types/index.ts

export interface Product {
    id: number;
    sku: string;
    slug: string;
    name: string | { bg: string; en: string };
    description: string | { bg: string; en: string };
    short_description: string | { bg: string; en: string };
    material: string | { bg: string; en: string };
    care_instructions: string;

    // Pricing
    price: number;
    sale_price: number | null;
    compare_at_price: number | null;
    final_price: number;
    discount_percentage: number | null;

    // Stock
    stock_quantity: number;
    is_in_stock: boolean;
    low_stock_threshold: number;
    is_low_stock: boolean;

    // Status
    is_active: boolean;
    is_featured: boolean;

    // Dimensions
    weight: string | null;
    dimensions: {
        width: string | null;
        height: string | null;
        depth: string | null;
    };
    
    // Size chart measurements (optional)
    // Measurements in centimeters: bust (ОГ), waist (ОТ), hips (ОХ)
    // For dresses: dressLength (дължина на роклята от високо)
    // For sets: blouseLength (дължина на блузата от високо), skirtLength (дължина на полата)
    size_chart?: Record<string, {
        bust: number;           // ОГ - обиколка гърди (bust/chest circumference) - required
        waist: number;          // ОТ - обиколка талия (waist circumference) - required
        hips: number;           // ОХ - обиколка ханш (hip circumference) - required
        dressLength?: number;   // Дължина на роклята от високо (dress length from top/shoulder) - optional
        blouseLength?: number;  // Дължина на блузата от високо (blouse length from top/shoulder) - optional
        skirtLength?: number;   // Дължина на полата (skirt length) - optional
    }> | null;

    // Relationships
    categories: Category[];
    variants: ProductVariant[];
    images: string[];
    primary_image: string;
    thumbnail?: string;

    // Meta
    meta_title: string | { bg: string; en: string };
    meta_description: string | { bg: string; en: string };

    // Timestamps
    created_at: string;
    updated_at: string;
}

export interface Category {
    id: number;
    slug: string;
    parent_id: number | null | undefined;
    name: string | { bg: string; en: string };
    description: string | { bg: string; en: string };
    meta_title: string | { bg: string; en: string };
    meta_description: string | { bg: string; en: string };

    // Display
    image?: string;
    position: number;
    is_active: boolean;
    show_in_menu: boolean;

    // Relations (optional, loaded when needed)
    children?: Category[];
    products?: Product[];
}

export interface ProductVariant {
    id: number;
    sku: string;
    price: number;
    final_price?: number;
    stock_quantity: number;
    is_active: boolean;
    is_in_stock: boolean;
    attributes: AttributeOption[];
    variant_name?: string;
    label?: string;
    size?: string; // Size value for convenience (e.g., "M", "L", "XL")
    images: string[];
}

export interface AttributeOption {
    id: number;
    slug: string;
    name: string;
    value: string;
    // hex_color removed - we only use size attribute now
}

export interface PaginationMeta {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
}

export interface ApiResponse<T> {
    data: T;
    meta?: PaginationMeta;
}

// Export order types
export type { Order, OrderItem, OrderAddress } from './order';

// Export collection types
export type { Collection } from './collection';

// Review types
export interface Review {
    id: number;
    product_id: number;
    user_id: number | null;
    user?: {
        id: number;
        name: string;
    };
    guest_name: string | null;
    guest_email: string | null;
    rating: number; // 1-5
    title: string | null;
    comment: string | null;
    is_verified_purchase: boolean;
    is_approved: boolean;
    helpful_count: number;
    author_name: string;
    created_at: string;
    updated_at: string;
}