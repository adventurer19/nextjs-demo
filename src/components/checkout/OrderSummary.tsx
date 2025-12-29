'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { formatDualCurrency } from '@/lib/utils/price';

interface OrderSummaryProps {
    cart: any;
}

export default function OrderSummary({ cart }: OrderSummaryProps) {
    const { t } = useLanguage();
    // Use the shared utility function
    const formatPrice = formatDualCurrency;
    return (
        <div className="bg-white p-6 rounded-lg shadow sticky top-4">
            <h2 className="text-xl font-bold mb-4">{t('cart.order_summary')}</h2>

            {/* Items */}
            <div className="space-y-4 mb-6">
                {cart.items.map((item: any) => (
                    <div key={item.id} className="flex gap-4">
                        <div className="relative w-20 h-20 flex-shrink-0 bg-gray-100 rounded overflow-hidden">
                            {item.product?.image ? (
                                <Image
                                    src={item.product.image}
                                    alt={item.product?.name || 'Product'}
                                    fill
                                    sizes="80px"
                                    className="object-cover"
                                    // Disable optimization for CloudFront/S3 images to avoid 403 errors
                                    unoptimized={
                                        item.product.image?.includes('cloudfront.net') ||
                                        item.product.image?.includes('amazonaws.com') ||
                                        item.product.image?.includes('laravel.test') ||
                                        item.product.image?.includes('localhost') ||
                                        item.product.image?.includes('maire.atelier.test')
                                    }
                                    onError={(e) => {
                                        // Fallback to placeholder if image fails to load
                                        const target = e.target as HTMLImageElement;
                                        target.src = '/placeholder-category.svg';
                                    }}
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-400 text-xs">
                                    {t('product.no_images')}
                                </div>
                            )}
                        </div>
                        <div className="flex-1">
                            <h3 className="font-medium">{item.product?.name}</h3>
                            {item.variant_name && (
                                <p className="text-sm text-gray-600">{item.variant_name}</p>
                            )}
                            <p className="text-sm text-gray-600">
                                {t('checkout.quantity_label', { quantity: item.quantity, price: formatPrice(item.price) })}
                            </p>
                        </div>
                        <div className="font-medium">{formatPrice(item.price * item.quantity)}</div>
                    </div>
                ))}
            </div>

            {/* Totals */}
            <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between text-gray-600">
                    <span>{t('checkout.subtotal_items', { count: cart.summary.total_items })}</span>
                    <span>{formatPrice(cart.summary.subtotal)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                    <span>{t('cart.shipping')}</span>
                    <span>
                        {cart.summary.shipping === 0 ? (
                            <span className="text-green-600 font-medium">{t('checkout.free_shipping')}</span>
                        ) : (
                            formatPrice(cart.summary.shipping)
                        )}
                    </span>
                </div>
                {cart.summary.tax > 0 && (
                    <div className="flex justify-between text-gray-600">
                        <span>{t('cart.tax')}</span>
                        <span>{formatPrice(cart.summary.tax)}</span>
                    </div>
                )}
                <div className="border-t pt-2 flex justify-between font-bold text-lg">
                    <span>{t('checkout.total')}</span>
                    <span>{formatPrice(cart.summary.total)}</span>
                </div>
            </div>

            {/* Free shipping notice */}
            {cart.summary.subtotal < 100 && (
                <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded text-sm text-blue-700">
                    {t('checkout.free_shipping_notice', { amount: formatPrice(100 - cart.summary.subtotal) })}
                </div>
            )}

            <Link
                href="/cart"
                className="mt-4 block text-center text-gray-600 hover:text-gray-900 underline text-sm"
            >
                {t('checkout.back_to_cart')}
            </Link>
        </div>
    );
}

