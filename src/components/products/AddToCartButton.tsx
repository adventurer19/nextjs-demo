// src/components/products/AddToCartButton.tsx
'use client';

import { useState } from 'react';
import { useAddToCart } from '@/hooks/useCart';
import { useLanguage } from '@/context/LanguageContext';
import { showToast } from '@/components/ui/ToastContainer';
import type { AddToCartPayload } from '@/types/cart';

interface AddToCartButtonProps {
    productId: number;
    variantId?: number;
    quantity?: number;
    className?: string;
    showQuantitySelector?: boolean;
    disabled?: boolean;
}

export default function AddToCartButton({
                                            productId,
                                            variantId,
                                            quantity: initialQuantity = 1,
                                            className = '',
                                            showQuantitySelector = false,
                                            disabled = false,
                                        }: AddToCartButtonProps) {
    const { t } = useLanguage();
    const [quantity, setQuantity] = useState(initialQuantity);
    const addToCart = useAddToCart();

    const handleAddToCart = async (e?: React.MouseEvent | React.TouchEvent) => {
        // Prevent default and stop propagation to avoid conflicts with parent elements
        if (e) {
            e.preventDefault();
            e.stopPropagation();
        }
        
        if (disabled) return;
        
        // All products require a variant (size) to be selected
        // Check if variantId is not provided or invalid
        if (variantId === undefined || variantId === null || typeof variantId !== 'number') {
            showToast(
                t('product.choose_variant_first') || t('product.choose_variant') || 'Моля, изберете размер',
                'error',
                'top-right'
            );
            return;
        }
        
        try {
            const payload: AddToCartPayload = {
                product_id: productId,
                quantity,
                variant_id: variantId,
            };

            await addToCart.mutateAsync(payload);

            // Show success notification using Toast (2 seconds duration)
            showToast(
                t('cart.added_to_cart') || t('product.add_to_cart') || 'Добавено в количката',
                'success',
                'top-right',
                2000 // 2 seconds
            );
        } catch (error: any) {
            // Better error handling for different error types
            let errorMessage = 'Грешка при добавяне в количката';
            
            if (error?.isNetworkError || !error?.response) {
                // Network error - no connection to server
                errorMessage = t('cart.network_error') || 
                              'Мрежова грешка. Моля проверете интернет връзката си и опитайте отново.';
            } else if (error?.response?.status === 422) {
                // Validation error - show specific validation messages
                const errorData = error.response?.data;
                if (errorData?.error?.details) {
                    // Laravel validation errors format
                    const validationErrors = errorData.error.details;
                    const firstError = Object.values(validationErrors).flat()[0];
                    errorMessage = firstError || errorData.error.message || 'Невалидни данни';
                } else if (errorData?.error?.message) {
                    errorMessage = errorData.error.message;
                } else if (errorData?.message) {
                    errorMessage = errorData.message;
                } else {
                    errorMessage = 'Невалидни данни. Моля проверете избраните опции.';
                }
            } else if (error?.response?.data?.message) {
                // Server error with message
                errorMessage = error.response.data.message;
            } else if (error?.response?.data?.error?.message) {
                // Server error with nested message
                errorMessage = error.response.data.error.message;
            } else if (error?.message && !error.message.includes('Network Error')) {
                // Other error messages
                errorMessage = error.message;
            } else {
                // Fallback to translation or default
                errorMessage = t('cart.add_to_cart_error') || 
                              t('product.add_to_cart') || 
                              'Грешка при добавяне в количката';
            }
            
            console.error('Failed to add to cart:', {
                error,
                message: errorMessage,
                response: error?.response?.data,
                status: error?.response?.status,
                isNetworkError: error?.isNetworkError
            });
            
            showToast(errorMessage, 'error', 'top-right');
        }
    };

    const isLoading = addToCart.isPending;

    return (
        <div className="relative">
            <div className="flex items-center gap-3">
                {showQuantitySelector && (
                    <div className="flex items-center border-2 border-gray-300">
                        <button
                            type="button"
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setQuantity(Math.max(1, quantity - 1));
                            }}
                            className="px-3 py-2 hover:bg-gray-50 active:bg-gray-100 transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed border-r-2 border-gray-300 touch-manipulation"
                            style={{ touchAction: 'manipulation' }}
                            disabled={isLoading || quantity <= 1}
                            aria-label={t('product.decrease_quantity') || 'Decrease quantity'}
                        >
                            <span className="font-light">−</span>
                        </button>
                        <span className="px-4 py-2 min-w-[3rem] text-center font-light border-r-2 border-gray-300">
              {quantity}
            </span>
                        <button
                            type="button"
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setQuantity(quantity + 1);
                            }}
                            className="px-3 py-2 hover:bg-gray-50 active:bg-gray-100 transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed touch-manipulation"
                            style={{ touchAction: 'manipulation' }}
                            disabled={isLoading}
                            aria-label={t('product.increase_quantity') || 'Increase quantity'}
                        >
                            <span className="font-light">+</span>
                        </button>
                    </div>
                )}

                <button
                    type="button"
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleAddToCart(e);
                    }}
                    disabled={isLoading || disabled}
                    className={`
                        w-full px-6 py-4 md:py-4
                        bg-gray-900 text-white font-light
                        hover:bg-gray-800 active:bg-gray-700
                        disabled:opacity-50 disabled:cursor-not-allowed
                        transition-all duration-300
                        flex items-center justify-center gap-2
                        min-h-[48px]
                        touch-manipulation
                        select-none
                        ${className}
                    `}
                    style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}
                >
                    {isLoading ? (
                        <>
                            <LoadingSpinner />
                            <span>{t('cart.adding') || t('product.add_to_cart')}</span>
                        </>
                    ) : (
                        t('product.add_to_cart')
                    )}
                </button>
            </div>
        </div>
    );
}

// Loading spinner component
function LoadingSpinner() {
    return (
        <svg
            className="animate-spin h-4 w-4"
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
    );
}