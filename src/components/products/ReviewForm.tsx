'use client';

import { useState } from 'react';
import { reviewsApi } from '@/lib/api/reviews';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/hooks/useAuth';

interface ReviewFormProps {
    productSlug: string;
    onSuccess?: () => void;
    onCancel?: () => void;
}

export default function ReviewForm({ productSlug, onSuccess, onCancel }: ReviewFormProps) {
    const { t } = useLanguage();
    const { user, isLoading: authLoading } = useAuth();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    
    const [formData, setFormData] = useState({
        rating: 0,
        title: '',
        comment: '',
        guest_name: '',
        guest_email: '',
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setError(null);

        console.log('Review form submitted', { 
            rating: formData.rating, 
            hasUser: !!user, 
            authLoading,
            productSlug 
        });

        // Wait for auth to finish loading
        if (authLoading) {
            setError(t('review.loading') || 'Моля изчакайте...');
            return;
        }

        if (formData.rating === 0) {
            setError(t('review.rating_required') || 'Моля изберете рейтинг');
            return;
        }

        // Validation for guests
        if (!user) {
            if (!formData.guest_name.trim()) {
                setError(t('review.name_required') || 'Моля въведете име');
                return;
            }
            if (!formData.title.trim()) {
                setError(t('review.title_required') || 'Моля въведете заглавие');
                return;
            }
            if (!formData.comment.trim()) {
                setError(t('review.comment_required') || 'Моля въведете коментар');
                return;
            }
        }

        setIsSubmitting(true);
        try {
            const reviewData: any = {
                rating: Number(formData.rating), // Ensure rating is a number
            };

            // For guests: title and comment are required
            // For authenticated users: title and comment are optional
            if (formData.title.trim()) {
                reviewData.title = formData.title.trim();
            }
            if (formData.comment.trim()) {
                reviewData.comment = formData.comment.trim();
            }

            // Guest fields only if not logged in
            if (!user) {
                reviewData.guest_name = formData.guest_name.trim();
                if (formData.guest_email.trim()) {
                    reviewData.guest_email = formData.guest_email.trim();
                }
            }

            console.log('Sending review data:', reviewData);
            const result = await reviewsApi.createReview(productSlug, reviewData);
            console.log('Review created:', result);
            
            if (result) {
                // Reset form
                setFormData({
                    rating: 0,
                    title: '',
                    comment: '',
                    guest_name: '',
                    guest_email: '',
                });
                
                onSuccess?.();
            } else {
                setError(t('review.submit_error') || 'Грешка при изпращане на ревюто');
            }
        } catch (err: any) {
            console.error('Review submission error:', err);
            console.error('Error details:', {
                message: err.message,
                response: err.response?.data,
                status: err.response?.status,
                validationErrors: err.validationErrors,
            });
            
            // Better error handling
            let errorMessage = t('review.submit_error') || 'Грешка при изпращане на ревюто';
            
            if (err.response?.data) {
                const errorData = err.response.data;
                
                // Laravel validation errors format: { message: "...", errors: { field: [...] } }
                if (errorData.errors) {
                    const errorKeys = Object.keys(errorData.errors);
                    if (errorKeys.length > 0) {
                        const firstError = errorData.errors[errorKeys[0]];
                        errorMessage = Array.isArray(firstError) ? firstError[0] : String(firstError);
                    }
                } 
                // Custom error message
                else if (errorData.message) {
                    errorMessage = errorData.message;
                }
                // Error object with message
                else if (errorData.error?.message) {
                    errorMessage = errorData.error.message;
                }
            } else if (err.validationErrors) {
                // Handle validation errors from client.ts
                const errorKeys = Object.keys(err.validationErrors);
                if (errorKeys.length > 0) {
                    const firstError = err.validationErrors[errorKeys[0]];
                    errorMessage = Array.isArray(firstError) ? firstError[0] : String(firstError);
                }
            } else if (err.message) {
                errorMessage = err.message;
            }
            
            setError(errorMessage);
        } finally {
            setIsSubmitting(false);
        }
    };

    const renderStars = (rating: number, interactive: boolean = false) => {
        return Array.from({ length: 5 }, (_, i) => {
            const starValue = i + 1;
            return (
                <button
                    key={i}
                    type="button"
                    onClick={() => interactive && setFormData({ ...formData, rating: starValue })}
                    disabled={!interactive || isSubmitting}
                    className={`
                        ${interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default'}
                        transition-transform
                        ${starValue <= rating ? 'text-yellow-400' : 'text-gray-300'}
                        disabled:opacity-50
                        text-2xl md:text-3xl
                    `}
                >
                    ★
                </button>
            );
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded text-red-800 text-sm">
                    {error}
                </div>
            )}

            {/* Rating */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t('review.rating') || 'Рейтинг'} *
                </label>
                <div className="flex items-center gap-2">
                    {renderStars(formData.rating, true)}
                    {formData.rating > 0 && (
                        <span className="text-sm text-gray-600 ml-2">
                            {formData.rating}/5
                        </span>
                    )}
                </div>
            </div>

            {/* Guest fields (only if not logged in) */}
            {!user && (
                <>
                    <div>
                        <label htmlFor="guest_name" className="block text-sm font-medium text-gray-700 mb-2">
                            {t('review.name') || 'Име'} *
                        </label>
                        <input
                            type="text"
                            id="guest_name"
                            value={formData.guest_name}
                            onChange={(e) => setFormData({ ...formData, guest_name: e.target.value })}
                            required
                            disabled={isSubmitting}
                            className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-900 disabled:opacity-50"
                        />
                    </div>
                    <div>
                        <label htmlFor="guest_email" className="block text-sm font-medium text-gray-700 mb-2">
                            {t('review.email') || 'Email'}
                        </label>
                        <input
                            type="email"
                            id="guest_email"
                            value={formData.guest_email}
                            onChange={(e) => setFormData({ ...formData, guest_email: e.target.value })}
                            disabled={isSubmitting}
                            className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-900 disabled:opacity-50"
                        />
                    </div>
                </>
            )}

            {/* Title */}
            <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                    {t('review.title') || 'Заглавие'}
                    {!user && <span className="text-red-500 ml-1">*</span>}
                </label>
                <input
                    type="text"
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    maxLength={255}
                    required={!user}
                    disabled={isSubmitting}
                    className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-900 disabled:opacity-50"
                />
            </div>

            {/* Comment */}
            <div>
                <label htmlFor="comment" className="block text-sm font-medium text-gray-700 mb-2">
                    {t('review.comment') || 'Коментар'}
                    {!user && <span className="text-red-500 ml-1">*</span>}
                </label>
                <textarea
                    id="comment"
                    value={formData.comment}
                    onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
                    rows={5}
                    maxLength={2000}
                    required={!user}
                    disabled={isSubmitting}
                    className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-900 disabled:opacity-50 resize-y"
                />
                <p className="text-xs text-gray-500 mt-1">
                    {formData.comment.length}/2000
                </p>
            </div>

            {/* Note about approval */}
            <p className="text-sm text-gray-600 italic">
                {t('review.approval_note') || 'Вашето ревю ще бъде прегледано преди публикуване.'}
            </p>

            {/* Buttons */}
            <div className="flex gap-4">
                <button
                    type="submit"
                    disabled={
                        isSubmitting || 
                        formData.rating === 0 || 
                        authLoading ||
                        (!user && (!formData.guest_name.trim() || !formData.title.trim() || !formData.comment.trim()))
                    }
                    className="px-6 py-3 bg-gray-900 text-white font-light hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    {isSubmitting 
                        ? (t('review.submitting') || 'Изпращане...') 
                        : (t('review.submit') || 'Изпрати ревю')
                    }
                </button>
                {onCancel && (
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isSubmitting}
                        className="px-6 py-3 border border-gray-300 text-gray-700 font-light hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        {t('common.cancel') || 'Отказ'}
                    </button>
                )}
            </div>
        </form>
    );
}

