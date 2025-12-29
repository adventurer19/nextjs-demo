// src/components/cart/CartDrawer.tsx
'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useCart, useRemoveCartItem } from '@/hooks/useCart';
import { useLanguage } from '@/context/LanguageContext';
import Link from 'next/link';
import Image from 'next/image';
import type { CartItem } from '@/types/cart';
import { formatDualCurrency, formatPriceDual } from '@/lib/utils/price';

type TranslationFn = (path: string, vars?: Record<string, unknown>) => string;
type FormatCurrencyFn = (value: number) => string;
type RemoveCartItemMutation = ReturnType<typeof useRemoveCartItem>;

interface CartDrawerProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
    const { t } = useLanguage();
    const { cart, isLoading } = useCart();
    const removeCartItem = useRemoveCartItem();
    const formatCurrency = (value: number) => formatDualCurrency(value);

    // Prevent body scroll when drawer is open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [isOpen]);

    // Close on Escape key
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && isOpen) {
                onClose();
            }
        };
        window.addEventListener('keydown', handleEscape);
        return () => window.removeEventListener('keydown', handleEscape);
    }, [isOpen, onClose]);

    const handleRemoveItem = (itemId: number) => {
        // Prevent multiple simultaneous removals
        if (removeCartItem.isPending) {
            return;
        }
        removeCartItem.mutate(itemId, {
            onError: (error: unknown) => {
                console.error('Failed to remove item:', error);
                // Error is already handled in the hook
            },
        });
    };

    // Check if cart is empty - use memoized check to prevent unnecessary re-renders
    const isEmpty = !cart?.items || !Array.isArray(cart.items) || cart.items.length === 0;

    // Only render portal on client side
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        return null;
    }

    const drawerContent = (
        <>
            {/* Backdrop - must be behind drawer but above other content */}
            {isOpen && (
                <div
                    className="fixed inset-0 z-[45] bg-black/50 transition-opacity duration-300"
                    onClick={onClose}
                    aria-hidden="true"
                />
            )}

            {/* Drawer - must be above backdrop and header (header is z-50) */}
            <div
                className={`fixed top-0 right-0 h-full w-full max-w-md bg-white z-[60] shadow-2xl transform transition-transform duration-300 ease-out ${
                    isOpen ? 'translate-x-0' : 'translate-x-full'
                }`}
                role="dialog"
                aria-modal="true"
                aria-label={t('cart.shopping_cart')}
            >
                <div className="flex flex-col h-full">
                    {/* Header - Elegant & Minimal */}
                    <div className="flex items-center justify-between px-4 md:px-6 py-4 md:py-5 border-b border-gray-200">
                        <div className="flex items-center gap-3">
                            <h2 className="text-lg md:text-xl font-light text-gray-900 tracking-tight">
                                {t('cart.shopping_cart')}
                            </h2>
                            {/* Link to full cart page - subtle, elegant */}
                            {!isEmpty && !isLoading && (
                                <Link
                                    href="/cart"
                                    onClick={onClose}
                                    className="text-xs text-gray-500 hover:text-gray-700 font-light underline underline-offset-2 transition-colors hidden sm:inline"
                                    title={t('cart.view_full_cart')}
                                >
                                    {t('cart.view_full')}
                                </Link>
                            )}
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={onClose}
                                className="p-2 hover:bg-gray-100 active:bg-gray-200 transition-colors touch-manipulation"
                                aria-label={t('common.close')}
                            >
                                <svg
                                    className="w-5 h-5 text-gray-600"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M6 18L18 6M6 6l12 12"
                                    />
                                </svg>
                            </button>
                        </div>
                    </div>

                    {/* Content - Ensure items are visible */}
                    <div className="flex-1 overflow-y-auto overflow-x-hidden flex flex-col" style={{ minHeight: 0 }}>
                        {isLoading ? (
                            <div className="flex items-center justify-center flex-1">
                                <svg
                                    className="animate-spin h-8 w-8 text-gray-900"
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                >
                                    <circle
                                        className="opacity-25"
                                        cx="12"
                                        cy="12"
                                        r="10"
                                        stroke="currentColor"
                                        strokeWidth="4"
                                    />
                                    <path
                                        className="opacity-75"
                                        fill="currentColor"
                                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                    />
                                </svg>
                            </div>
                        ) : isEmpty ? (
                            <div className="flex flex-col items-center justify-center flex-1 w-full px-4 md:px-6 py-16 md:py-20">
                                {/* Shopping bag icon with subtle animation */}
                                <div className="relative mb-6">
                                    <svg
                                        className="w-20 h-20 md:w-24 md:h-24 text-gray-200 animate-pulse"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                        aria-hidden="true"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={1}
                                            d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                                        />
                                    </svg>
                                    {/* Subtle circle background */}
                                    <div className="absolute inset-0 -z-10 flex items-center justify-center">
                                        <div className="w-24 h-24 md:w-28 md:h-28 rounded-full bg-gray-50"></div>
                                    </div>
                                </div>
                                
                                {/* Title */}
                                <h3 className="text-xl md:text-2xl font-light text-gray-900 mb-3 tracking-tight text-center">
                                    {t('cart.empty_title')}
                                </h3>
                                
                                {/* Description */}
                                <p className="text-sm md:text-base text-gray-500 mb-8 text-center font-light max-w-sm leading-relaxed">
                                    {t('cart.empty_desc')}
                                </p>
                                
                                {/* CTA Button */}
                                <button
                                    onClick={onClose}
                                    className="px-8 py-3.5 md:px-10 md:py-4 bg-gray-900 text-white text-sm md:text-base font-light hover:bg-gray-800 active:bg-gray-700 transition-all duration-300 border border-gray-900 touch-manipulation tracking-wide uppercase"
                                >
                                    {t('cart.continue_shopping')}
                                </button>
                            </div>
                        ) : (
                            <div className="px-4 md:px-6 py-4 md:py-6">
                                {cart?.items && Array.isArray(cart.items) && cart.items.length > 0 ? (
                                    <CartDrawerItemsTable
                                        items={cart.items}
                                        onRemoveItem={handleRemoveItem}
                                        removeCartItem={removeCartItem}
                                        t={t}
                                        formatCurrency={formatCurrency}
                                    />
                                ) : (
                                    <div className="text-center py-8">
                                        <p className="text-sm text-gray-500 font-light">
                                            {t('cart.empty_title')}
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Footer - Summary & Actions */}
                    {!isLoading && !isEmpty && cart && (
                        <div className="border-t border-gray-200 bg-white">
                            {/* Summary - Elegant Typography */}
                            <div className="px-4 md:px-6 py-4 space-y-2 md:space-y-3">
                                <div className="flex justify-between text-gray-600 text-sm md:text-base font-light">
                                    <span>
                                        {t('cart.subtotal')} ({cart.summary.total_items}{' '}
                                        {cart.summary.total_items === 1 ? t('cart.item') : t('cart.items')})
                                    </span>
                                    <span>{formatCurrency(cart.summary.subtotal)}</span>
                                </div>
                                <div className="flex justify-between text-gray-600 text-sm md:text-base font-light">
                                    <span>{t('cart.shipping')}</span>
                                    <span>
                                        {cart.summary.shipping === 0
                                            ? t('cart.free')
                                            : formatCurrency(cart.summary.shipping)}
                                    </span>
                                </div>
                                {cart.summary.tax > 0 && (
                                    <div className="flex justify-between text-gray-600 text-sm md:text-base font-light">
                                        <span>{t('cart.tax')}</span>
                                        <span>{formatCurrency(cart.summary.tax)}</span>
                                    </div>
                                )}
                                <div className="border-t pt-2 md:pt-3 flex justify-between font-light text-base md:text-lg text-gray-900">
                                    <span>{t('cart.total')}</span>
                                    <span>{formatCurrency(cart.summary.total)}</span>
                                </div>
                            </div>

                            {/* Actions - Consistent with Cart Page */}
                            <div className="px-4 md:px-6 pb-4 md:pb-6 space-y-3">
                                <Link
                                    href="/checkout"
                                    onClick={onClose}
                                    className="block w-full py-3 md:py-3.5 bg-gray-900 text-white text-center font-light hover:bg-gray-800 active:bg-gray-700 transition-all duration-300 text-sm md:text-base min-h-[48px] flex items-center justify-center touch-manipulation border border-gray-900"
                                >
                                    {t('cart.proceed_to_checkout')}
                                </Link>
                                <Link
                                    href="/cart"
                                    onClick={onClose}
                                    className="block w-full py-3 md:py-3.5 border border-gray-300 text-gray-700 text-center font-light hover:bg-gray-50 active:bg-gray-100 transition-all duration-300 text-sm md:text-base min-h-[48px] flex items-center justify-center touch-manipulation"
                                >
                                    {t('cart.view_cart')}
                                </Link>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    );

    // Render drawer via portal directly to body, outside of header
    return createPortal(drawerContent, document.body);
}

// Single Item View - Simple display with thumbnail, title, and price
function CartDrawerItemsTable({
    items,
    onRemoveItem,
    removeCartItem,
    t,
    formatCurrency,
}: {
    items: CartItem[];
    onRemoveItem: (itemId: number) => void;
    removeCartItem: RemoveCartItemMutation;
    t: TranslationFn;
    formatCurrency: FormatCurrencyFn;
}) {
    // Filter out invalid items
    const validItems = items?.filter((item): item is CartItem => Boolean(item && item.product)) || [];

    // If no valid items, return empty state
    if (validItems.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-12 md:py-16">
                <svg
                    className="w-12 h-12 text-gray-200 mb-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1}
                        d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                    />
                </svg>
                <p className="text-sm text-gray-500 font-light">{t('cart.empty_title')}</p>
            </div>
        );
    }

    return (
        <div className="w-full space-y-3">
            {/* Header */}
            <div className="grid grid-cols-[1fr_auto_auto_auto_auto] gap-2 sm:gap-3 px-2 sm:px-3 py-2 border-b border-gray-200 bg-gray-50">
                <div className="text-[10px] sm:text-xs uppercase tracking-wider text-gray-500 font-light">
                    {t('product.name')}
                </div>
                <div className="text-[10px] sm:text-xs uppercase tracking-wider text-gray-500 font-light text-center">
                    {t('cart.quantity')}
                </div>
                <div className="text-[10px] sm:text-xs uppercase tracking-wider text-gray-500 font-light text-right">
                    {t('cart.price')}
                </div>
                <div className="text-[10px] sm:text-xs uppercase tracking-wider text-gray-500 font-light text-right">
                    {t('cart.total')}
                </div>
                <div className="text-[10px] sm:text-xs uppercase tracking-wider text-gray-500 font-light text-right">
                    {t('cart.remove')}
                </div>
            </div>
            
            {/* Items */}
            {validItems.map((item) => (
                <CartDrawerItemCard
                    key={item.id}
                    item={item}
                    onRemoveItem={onRemoveItem}
                    removeCartItem={removeCartItem}
                    t={t}
                    formatCurrency={formatCurrency}
                />
            ))}
        </div>
    );
}

function CartDrawerItemCard({
    item,
    onRemoveItem,
    removeCartItem,
    t,
    formatCurrency,
}: {
    item: CartItem;
    onRemoveItem: (itemId: number) => void;
    removeCartItem: RemoveCartItemMutation;
    t: TranslationFn;
    formatCurrency: FormatCurrencyFn;
}) {
    const [imageError, setImageError] = useState(false);
    const imageUrl = item.product.image;
    const hasValidImage =
        imageUrl &&
        typeof imageUrl === 'string' &&
        imageUrl.trim() !== '' &&
        !imageUrl.includes('placeholder') &&
        (imageUrl.startsWith('http') || imageUrl.startsWith('/'));

    // Format prices with BGN and EUR on separate lines
    const unitPriceFormatted = formatPriceDual(item.price);
    const totalPriceFormatted = formatPriceDual(item.subtotal);
    
    // Get size from variant - check multiple possible locations
    const getSize = () => {
        if (!item.variant) return null;
        
        // Check attributes object (key-value pairs from backend)
        const attrs = item.variant.attributes;
        if (attrs && typeof attrs === 'object') {
            // Try different case variations
            const size = attrs.size || attrs.Size || attrs.SIZE || attrs['size'] || attrs['Size'];
            if (size) return size;
        }
        
        // Check variant name for size pattern
        if (item.variant.name) {
            const sizeMatch = item.variant.name.match(/\b(S|M|L|XL|XXL|XS|XXXL)\b/i);
            if (sizeMatch) return sizeMatch[0].toUpperCase();
        }
        
        return null;
    };
    
    const size = getSize();

    return (
        <div className="grid grid-cols-[1fr_auto_auto_auto_auto] gap-2 sm:gap-3 items-center p-2 sm:p-3 border border-gray-200 bg-white overflow-x-auto">
            {/* Product */}
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                <Link
                    href={`/products/${item.product.slug}`}
                    className="relative h-12 w-12 sm:h-16 sm:w-16 flex-shrink-0 overflow-hidden border border-gray-200 bg-gray-50"
                >
                    {hasValidImage && !imageError ? (
                        <Image
                            src={imageUrl}
                            alt={item.product.name}
                            fill
                            sizes="(max-width: 640px) 48px, 64px"
                            className="object-cover"
                            unoptimized={
                                imageUrl.includes('laravel.test') ||
                                imageUrl.includes('localhost') ||
                                imageUrl.includes('maire.atelier.test') ||
                                imageUrl.includes('cloudfront.net') ||
                                imageUrl.includes('amazonaws.com')
                            }
                            onError={() => setImageError(true)}
                        />
                    ) : (
                        <div className="flex h-full w-full items-center justify-center text-gray-300">
                            <svg
                                className="h-5 w-5 sm:h-6 sm:w-6"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={1.5}
                                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                                />
                            </svg>
                        </div>
                    )}
                </Link>
                <div className="min-w-0">
                    <Link
                        href={`/products/${item.product.slug}`}
                        className="block font-light text-xs sm:text-sm text-gray-900 transition-colors hover:text-gray-600 line-clamp-2"
                    >
                        {item.product.name}
                    </Link>
                    {size && (
                        <span className="inline-block mt-1 px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-xs font-light uppercase tracking-wide text-gray-600 border border-gray-300 bg-gray-50">
                            {size}
                        </span>
                    )}
                </div>
            </div>

            {/* Quantity */}
            <div className="text-center">
                <span className="text-sm sm:text-base font-light text-gray-900">{item.quantity}</span>
            </div>

            {/* Unit Price */}
            <div className="text-right">
                <div className="flex flex-col items-end">
                    <span className="text-xs sm:text-sm font-light text-gray-900">{unitPriceFormatted.bgn}</span>
                    <span className="text-[10px] sm:text-xs font-light text-gray-600">{unitPriceFormatted.eur}</span>
                </div>
            </div>

            {/* Total Price */}
            <div className="text-right">
                <div className="flex flex-col items-end">
                    <span className="text-xs sm:text-sm font-light text-gray-900">{totalPriceFormatted.bgn}</span>
                    <span className="text-[10px] sm:text-xs font-light text-gray-600">{totalPriceFormatted.eur}</span>
                </div>
            </div>

            {/* Remove */}
            <div className="text-right">
                <button
                    onClick={() => onRemoveItem(item.id)}
                    disabled={removeCartItem.isPending}
                    className="inline-flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center border border-gray-300 p-0 text-gray-400 transition-colors hover:border-red-300 hover:text-red-600 active:text-red-700 disabled:opacity-50 touch-manipulation flex-shrink-0"
                    aria-label={t('cart.remove_item')}
                >
                    <svg className="h-3.5 w-3.5 sm:h-4 sm:w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
        </div>
    );
}
