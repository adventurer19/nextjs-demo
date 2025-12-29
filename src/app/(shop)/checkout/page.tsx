'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/hooks/useCart';
import { ordersApi } from '@/lib/api/orders';
import { useLanguage } from '@/context/LanguageContext';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import CheckoutForm from '@/components/checkout/CheckoutForm';
import OrderSummary from '@/components/checkout/OrderSummary';
import { hasCookieConsent } from '@/lib/cookies';
import CookieBanner from '@/components/ui/CookieBanner';

export default function CheckoutPage() {
    const { t, lang } = useLanguage();
    const router = useRouter();
    const { cart, isLoading: cartLoading } = useCart();
    const queryClient = useQueryClient();
    const { user, isLoading: authLoading } = useAuth();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showCookieBanner, setShowCookieBanner] = useState(false);

    // Redirect if cart is empty (but not when submitting an order)
    useEffect(() => {
        if (!cartLoading && !isSubmitting && (!cart || cart.items.length === 0)) {
            router.push('/cart');
        }
    }, [cart, cartLoading, isSubmitting, router]);

    const handleSubmit = async (formData: any) => {
        // Check if user has accepted cookies
        if (!hasCookieConsent()) {
            setError(t('checkout.cookie_consent_required'));
            setShowCookieBanner(true);
            // Scroll to top to show error and cookie banner
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }

        setIsSubmitting(true);
        setError(null);

        try {
            // Get cart token - always include it (for guest users or if logged in user has items from before login)
            const { getOrCreateCartToken } = await import('@/lib/cartToken');
            const cartToken = getOrCreateCartToken();

            // Prepare order data - explicitly build it to avoid including unwanted fields
            const orderData: any = {
                payment_method: formData.payment_method,
                payment_data: formData.payment_data,
                shipping_provider: formData.shipping_provider,
                shipping_method: formData.shipping_method,
                phone: formData.phone, // Phone is always required
                cart_token: cartToken,
                locale: lang, // User's language preference for email
            };

            // Add shipping address only if method is 'address'
            if (formData.shipping_method === 'address' && formData.shipping_address) {
                orderData.shipping_address = {
                    city: formData.shipping_address.city,
                    address_line1: formData.shipping_address.address_line1,
                    country: formData.shipping_address.country || 'Bulgaria',
                };
            }

            // Add office data only if method is 'office'
            if (formData.shipping_method === 'office') {
                if (formData.shipping_office_id) {
                    orderData.shipping_office_id = formData.shipping_office_id;
                    if (formData.shipping_office_name) {
                        orderData.shipping_office_name = formData.shipping_office_name;
                    }
                    if (formData.shipping_office_address) {
                        orderData.shipping_office_address = formData.shipping_office_address;
                    }
                }
            }

            // Add guest fields ONLY if user is NOT logged in
            // IMPORTANT: Do not include guest fields if user exists (even if formData contains them)
            // Double-check: if user is truthy (exists), do NOT add guest fields
            const isGuest = !user || user === null || user === undefined;
            
            if (isGuest) {
                // Only add guest fields if they exist and are not empty
                if (formData.guest_name && formData.guest_name.trim()) {
                    orderData.guest_name = formData.guest_name.trim();
                }
                if (formData.guest_email && formData.guest_email.trim()) {
                    orderData.guest_email = formData.guest_email.trim();
                }
            }
            // If user is logged in (isGuest === false), guest_name and guest_email are NOT included
            // This ensures backend validation doesn't fail

            // Add invoice data if needed
            if (formData.requires_invoice) {
                orderData.requires_invoice = true;
                if (formData.invoice_company_name) {
                    orderData.invoice_company_name = formData.invoice_company_name;
                }
                if (formData.invoice_eik) {
                    orderData.invoice_eik = formData.invoice_eik;
                }
                if (formData.invoice_vat_number) {
                    orderData.invoice_vat_number = formData.invoice_vat_number;
                }
                if (formData.invoice_mol) {
                    orderData.invoice_mol = formData.invoice_mol;
                }
                if (formData.invoice_address) {
                    orderData.invoice_address = formData.invoice_address;
                }
            }

            // Add notes if provided
            if (formData.notes) {
                orderData.notes = formData.notes;
            }

            // Add discount if provided
            if (formData.discount_total !== undefined) {
                orderData.discount_total = formData.discount_total;
            }

            // Debug: Log what we're sending (remove in production)
            console.log('Order data being sent:', {
                hasUser: !!user,
                isGuest: isGuest,
                hasGuestName: !!orderData.guest_name,
                hasGuestEmail: !!orderData.guest_email,
                orderDataKeys: Object.keys(orderData),
            });

            const order = await ordersApi.createOrder(orderData);

            // Clear cart in frontend to update UI immediately
            try {
                const { cartApi } = await import('@/lib/api/cart');
                await cartApi.clearCart();
                
                // Invalidate cart queries to refresh UI
                queryClient.invalidateQueries({ queryKey: ['cart'] });
            } catch (e) {
                // If cart clearing fails, it's not critical - backend already cleared it
                console.warn('Failed to clear cart in frontend:', e);
            }

            // Redirect to success page - use replace to prevent going back to checkout
            const orderId = order.order_number || order.id;
            if (orderId) {
                // Use replace to prevent back navigation to checkout
                router.replace(`/checkout/success?order=${orderId}`);
            } else {
                // Fallback: redirect even without order ID
                router.replace('/checkout/success');
            }
        } catch (err: any) {
            // Extract error message from various possible formats
            let errorMessage = 'An error occurred while creating the order';
            
            if (err.response?.data) {
                const data = err.response.data;
                // Try different error message formats
                if (data.message) {
                    errorMessage = data.message;
                } else if (data.error) {
                    // Handle both string and object error formats
                    if (typeof data.error === 'string') {
                        errorMessage = data.error;
                    } else if (data.error.message) {
                        errorMessage = data.error.message;
                    }
                } else if (data.errors) {
                    // Format validation errors - show first error or combine them
                    const errorKeys = Object.keys(data.errors);
                    if (errorKeys.length > 0) {
                        const firstError = data.errors[errorKeys[0]];
                        errorMessage = Array.isArray(firstError) ? firstError[0] : String(firstError);
                        
                        // If multiple errors, add count
                        if (errorKeys.length > 1) {
                            errorMessage += ` (and ${errorKeys.length - 1} more errors)`;
                        }
                    }
                } else if (err.validationErrors) {
                    // Handle validationErrors from enhanced error
                    const errorKeys = Object.keys(err.validationErrors);
                    if (errorKeys.length > 0) {
                        const firstError = err.validationErrors[errorKeys[0]];
                        errorMessage = Array.isArray(firstError) ? firstError[0] : String(firstError);
                    }
                }
            } else if (err.message) {
                errorMessage = err.message;
            }
            
            setError(errorMessage);
            setIsSubmitting(false);
        }
    };

    if (cartLoading || authLoading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
                    <p className="mt-4 text-gray-600">{t('cart.loading')}</p>
                </div>
            </div>
        );
    }

    if (!cart || cart.items.length === 0) {
        return null; // Will redirect
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="container mx-auto px-4">
                <h1 className="text-3xl font-bold mb-4">{t('checkout.title')}</h1>

                {error && (
                    <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                        {error}
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2">
                        <CheckoutForm
                            user={user}
                            onSubmit={handleSubmit}
                            isSubmitting={isSubmitting}
                        />
                    </div>

                    <div className="lg:col-span-1">
                        <OrderSummary cart={cart} />
                    </div>
                </div>
            </div>
            
            {/* Show cookie banner if consent is required */}
            {showCookieBanner && (
                <CookieBanner
                    forceShow={true}
                    onConsentAccepted={() => {
                        setShowCookieBanner(false);
                        setError(null);
                    }}
                />
            )}
        </div>
    );
}

