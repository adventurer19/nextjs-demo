// src/app/(shop)/products/[slug]/ProductTabs.tsx
'use client';

import { useLanguage } from '@/context/LanguageContext';
import type { Product } from '@/types';
import Tabs from '@/components/ui/Tabs';
import ReviewsSection from '@/components/products/ReviewsSection';

/**
 * Product details section with additional info - Elegant Design
 * Client component to support dynamic language switching
 */
export default function ProductTabs({ product }: { product: Product }) {
    const { lang, t } = useLanguage();

    // Helper to get localized value
    const getLocalized = (val: any) => {
        if (typeof val === 'string') return val;
        return val?.[lang] || val?.bg || val?.en || '';
    };

    const description = getLocalized(product.description);
    const material = getLocalized(product.material);

    // Build tabs array
    const tabs = [];

    if (description) {
        tabs.push({
            id: 'description',
            label: t('product.description_title'),
            content: (
                <div className="prose prose-gray max-w-none prose-sm md:prose-base">
                    <p className="text-gray-600 leading-relaxed text-base md:text-lg font-light">
                        {description}
                    </p>
                </div>
            ),
        });
    }

    if (material) {
        tabs.push({
            id: 'material',
            label: t('product.material'),
            content: (
                <p className="text-gray-600 text-base md:text-lg font-light leading-relaxed">
                    {material}
                </p>
            ),
        });
    }

    // Reviews tab - always show
    tabs.push({
        id: 'reviews',
        label: t('review.reviews') || 'Ревюта',
        content: <ReviewsSection productSlug={product.slug} />,
    });

    if (tabs.length === 0) return null;

    return <Tabs tabs={tabs} defaultTab="description" />;
}

