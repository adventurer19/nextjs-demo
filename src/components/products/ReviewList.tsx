'use client';

import { useState, useEffect } from 'react';
import type { Review, PaginationMeta } from '@/types';
import { reviewsApi } from '@/lib/api/reviews';
import { useLanguage } from '@/context/LanguageContext';
import ReviewItem from './ReviewItem';

interface ReviewListProps {
    productSlug: string;
}

export default function ReviewList({ productSlug }: ReviewListProps) {
    const { t } = useLanguage();
    const [reviews, setReviews] = useState<Review[]>([]);
    const [meta, setMeta] = useState<PaginationMeta | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const loadReviews = async (page: number = 1) => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await reviewsApi.getProductReviews(productSlug, page);
            setReviews(response.data);
            setMeta(response.meta || null);
            setCurrentPage(page);
        } catch (err) {
            console.error('Error loading reviews:', err);
            setError(t('review.load_error') || 'Грешка при зареждане на ревюта');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadReviews(1);
    }, [productSlug]);

    const handlePageChange = (page: number) => {
        loadReviews(page);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleReviewUpdate = () => {
        loadReviews(currentPage);
    };

    if (isLoading && reviews.length === 0) {
        return (
            <div className="text-center py-8">
                <p className="text-gray-600">{t('review.loading') || 'Зареждане на ревюта...'}</p>
            </div>
        );
    }

    if (error && reviews.length === 0) {
        return (
            <div className="text-center py-8">
                <p className="text-red-600">{error}</p>
                <button
                    onClick={() => loadReviews(1)}
                    className="mt-4 px-4 py-2 bg-gray-900 text-white hover:bg-gray-800 transition-colors"
                >
                    {t('common.retry') || 'Опитай отново'}
                </button>
            </div>
        );
    }

    if (reviews.length === 0) {
        return (
            <div className="text-center py-8">
                <p className="text-gray-600">
                    {t('review.no_reviews') || 'Все още няма ревюта за този продукт.'}
                </p>
            </div>
        );
    }

    return (
        <div>
            {/* Reviews List */}
            <div className="space-y-0">
                {reviews.map((review) => (
                    <ReviewItem
                        key={review.id}
                        review={review}
                        onHelpful={handleReviewUpdate}
                    />
                ))}
            </div>

            {/* Pagination */}
            {meta && meta.last_page > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8">
                    <button
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 1}
                        className="px-4 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        {t('general.previous') || 'Предишна'}
                    </button>
                    
                    <div className="flex items-center gap-1">
                        {Array.from({ length: meta.last_page }, (_, i) => i + 1)
                            .filter((page) => {
                                // Show first, last, current, and pages around current
                                return (
                                    page === 1 ||
                                    page === meta.last_page ||
                                    (page >= currentPage - 1 && page <= currentPage + 1)
                                );
                            })
                            .map((page, index, array) => {
                                // Add ellipsis if needed
                                const prevPage = array[index - 1];
                                const showEllipsis = prevPage && page - prevPage > 1;
                                
                                return (
                                    <div key={page} className="flex items-center gap-1">
                                        {showEllipsis && (
                                            <span className="px-2 text-gray-500">...</span>
                                        )}
                                        <button
                                            onClick={() => handlePageChange(page)}
                                            className={`px-4 py-2 border transition-colors ${
                                                currentPage === page
                                                    ? 'bg-gray-900 text-white border-gray-900'
                                                    : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                                            }`}
                                        >
                                            {page}
                                        </button>
                                    </div>
                                );
                            })}
                    </div>

                    <button
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage === meta.last_page}
                        className="px-4 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        {t('general.next') || 'Следваща'}
                    </button>
                </div>
            )}

            {/* Loading indicator for pagination */}
            {isLoading && reviews.length > 0 && (
                <div className="text-center py-4">
                    <p className="text-gray-600 text-sm">{t('review.loading') || 'Зареждане...'}</p>
                </div>
            )}
        </div>
    );
}

