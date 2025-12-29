'use client';

import { useState } from 'react';
import type { Review } from '@/types';
import { reviewsApi } from '@/lib/api/reviews';
import { useLanguage } from '@/context/LanguageContext';

interface ReviewItemProps {
    review: Review;
    onHelpful?: () => void;
}

export default function ReviewItem({ review, onHelpful }: ReviewItemProps) {
    const { t } = useLanguage();
    const [isMarkingHelpful, setIsMarkingHelpful] = useState(false);
    const [helpfulCount, setHelpfulCount] = useState(review.helpful_count);

    const handleMarkHelpful = async () => {
        if (isMarkingHelpful) return;
        
        setIsMarkingHelpful(true);
        try {
            const updated = await reviewsApi.markHelpful(review.id);
            if (updated) {
                setHelpfulCount(updated.helpful_count);
                onHelpful?.();
            }
        } catch (error) {
            console.error('Error marking review as helpful:', error);
        } finally {
            setIsMarkingHelpful(false);
        }
    };

    // Format date
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('bg-BG', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    // Render stars
    const renderStars = (rating: number) => {
        return Array.from({ length: 5 }, (_, i) => (
            <span
                key={i}
                className={i < rating ? 'text-yellow-400' : 'text-gray-300'}
            >
                ★
            </span>
        ));
    };

    return (
        <div className="border-b border-gray-200 pb-6 mb-6 last:border-b-0 last:mb-0">
            {/* Header */}
            <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="flex items-center gap-1 text-lg">
                            {renderStars(review.rating)}
                        </div>
                        {review.is_verified_purchase && (
                            <span className="text-xs px-2 py-1 bg-green-100 text-green-800 rounded">
                                {t('review.verified_purchase') || 'Потвърдена покупка'}
                            </span>
                        )}
                    </div>
                    {review.title && (
                        <h4 className="text-base md:text-lg font-medium text-gray-900 mb-1">
                            {review.title}
                        </h4>
                    )}
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                        <span className="font-medium">{review.author_name}</span>
                        <span>•</span>
                        <span>{formatDate(review.created_at)}</span>
                    </div>
                </div>
            </div>

            {/* Comment */}
            {review.comment && (
                <p className="text-gray-700 text-sm md:text-base leading-relaxed mb-4">
                    {review.comment}
                </p>
            )}

            {/* Helpful button */}
            <button
                onClick={handleMarkHelpful}
                disabled={isMarkingHelpful}
                className="text-sm text-gray-600 hover:text-gray-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
                <span>{t('review.helpful') || 'Полезно'}</span>
                {helpfulCount > 0 && (
                    <span className="text-gray-500">({helpfulCount})</span>
                )}
            </button>
        </div>
    );
}



