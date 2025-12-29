'use client';

import { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import ReviewList from './ReviewList';
import ReviewForm from './ReviewForm';

interface ReviewsSectionProps {
    productSlug: string;
}

export default function ReviewsSection({ productSlug }: ReviewsSectionProps) {
    const { t } = useLanguage();
    const [showForm, setShowForm] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);

    const handleReviewSubmitted = () => {
        setShowForm(false);
        // Trigger refresh of review list
        setRefreshKey((prev) => prev + 1);
    };

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <h3 className="text-xl md:text-2xl font-light text-gray-900">
                    {t('review.reviews') || 'Ревюта'}
                </h3>
                {!showForm && (
                    <button
                        onClick={() => setShowForm(true)}
                        className="px-6 py-3 bg-gray-900 text-white font-light hover:bg-gray-800 transition-colors text-sm md:text-base"
                    >
                        {t('review.write_review') || 'Напиши ревю'}
                    </button>
                )}
            </div>

            {/* Review Form */}
            {showForm && (
                <div className="border border-gray-200 rounded-lg p-6 md:p-8 bg-gray-50">
                    <div className="flex items-center justify-between mb-6">
                        <h4 className="text-lg md:text-xl font-medium text-gray-900">
                            {t('review.write_review') || 'Напиши ревю'}
                        </h4>
                        <button
                            onClick={() => setShowForm(false)}
                            className="text-gray-500 hover:text-gray-700 text-2xl leading-none"
                            aria-label={t('general.close') || 'Затвори'}
                        >
                            ×
                        </button>
                    </div>
                    <ReviewForm
                        productSlug={productSlug}
                        onSuccess={handleReviewSubmitted}
                        onCancel={() => setShowForm(false)}
                    />
                </div>
            )}

            {/* Reviews List */}
            <div key={refreshKey}>
                <ReviewList productSlug={productSlug} />
            </div>
        </div>
    );
}



