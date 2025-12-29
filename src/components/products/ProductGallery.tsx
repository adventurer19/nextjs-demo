// src/components/products/ProductGallery.tsx
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useLanguage } from '@/context/LanguageContext';

interface ProductGalleryProps {
    images: string[];
    productName: string;
}

export default function ProductGallery({ images, productName }: ProductGalleryProps) {
    const { t } = useLanguage();
    const [selectedImage, setSelectedImage] = useState(0);
    const [touchStart, setTouchStart] = useState(0);
    const [touchEnd, setTouchEnd] = useState(0);
    const [validImages, setValidImages] = useState<string[]>(images || []);
    const [brokenImageUrls, setBrokenImageUrls] = useState<Set<string>>(new Set());
    const [loadedImages, setLoadedImages] = useState<Set<string>>(new Set());

    // Initialize valid images when images prop changes
    useEffect(() => {
        if (!images || images.length === 0) {
            setValidImages([]);
            return;
        }

        // Start with all images, filter as errors occur
        setValidImages(images);
        setBrokenImageUrls(new Set());
        setLoadedImages(new Set());
    }, [images]);

    // Handle image load error - immediately remove from valid images
    const handleImageError = useCallback((imageUrl: string) => {
        setBrokenImageUrls(prev => {
            if (prev.has(imageUrl)) return prev; // Already marked as broken
            const newSet = new Set(prev);
            newSet.add(imageUrl);
            
            // Immediately filter out broken image
            setValidImages(current => {
                const filtered = current.filter(img => img !== imageUrl);
                // Adjust selected image if current one was removed
                if (selectedImage >= filtered.length && filtered.length > 0) {
                    setSelectedImage(Math.max(0, filtered.length - 1));
                }
                return filtered;
            });
            
            return newSet;
        });
    }, [selectedImage]);

    // Handle successful image load
    const handleImageLoad = useCallback((imageUrl: string) => {
        setLoadedImages(prev => {
            const newSet = new Set(prev);
            newSet.add(imageUrl);
            return newSet;
        });
    }, []);

    if (!validImages || validImages.length === 0) {
        return (
            <div className="aspect-[4/5] md:aspect-[4/5] bg-gray-50 border border-gray-300 flex items-center justify-center">
                <span className="text-gray-400 text-sm md:text-base font-light">{t('product.no_images') || 'No images available'}</span>
            </div>
        );
    }

    // Swipe handlers for mobile
    const minSwipeDistance = 50;

    const onTouchStart = (e: React.TouchEvent) => {
        setTouchEnd(0);
        setTouchStart(e.targetTouches[0].clientX);
    };

    const onTouchMove = (e: React.TouchEvent) => {
        setTouchEnd(e.targetTouches[0].clientX);
    };

    const onTouchEnd = () => {
        if (!touchStart || !touchEnd) return;
        const distance = touchStart - touchEnd;
        const isLeftSwipe = distance > minSwipeDistance;
        const isRightSwipe = distance < -minSwipeDistance;

        if (isLeftSwipe && selectedImage < validImages.length - 1) {
            setSelectedImage(prev => prev + 1);
        }
        if (isRightSwipe && selectedImage > 0) {
            setSelectedImage(prev => prev - 1);
        }
    };

    return (
        <div className="space-y-3 md:space-y-4">
            {/* Main Image - Sharp Design */}
            <div 
                className="relative aspect-[4/5] bg-gray-50 border border-gray-300 overflow-hidden touch-pan-y"
                onTouchStart={onTouchStart}
                onTouchMove={onTouchMove}
                onTouchEnd={onTouchEnd}
            >
                <img
                    src={validImages[selectedImage]}
                    alt={`${productName} - ${selectedImage + 1}`}
                    className="w-full h-full object-cover"
                    loading="eager"
                    onError={() => handleImageError(validImages[selectedImage])}
                    onLoad={() => handleImageLoad(validImages[selectedImage])}
                />
                

                {/* Navigation arrows for desktop - Sharp Design */}
                {validImages.length > 1 && (
                    <>
                        <button
                            onClick={() => setSelectedImage(prev => Math.max(0, prev - 1))}
                            disabled={selectedImage === 0}
                            className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 bg-white/95 hover:bg-white backdrop-blur-sm text-gray-900 w-10 h-10 items-center justify-center shadow-sm transition-all duration-300 hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed border border-gray-300"
                            aria-label={t('common.previous')}
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19l-7-7 7-7" />
                            </svg>
                        </button>
                        <button
                            onClick={() => setSelectedImage(prev => Math.min(validImages.length - 1, prev + 1))}
                            disabled={selectedImage === validImages.length - 1}
                            className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 bg-white/95 hover:bg-white backdrop-blur-sm text-gray-900 w-10 h-10 items-center justify-center shadow-sm transition-all duration-300 hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed border border-gray-300"
                            aria-label={t('common.next')}
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" />
                            </svg>
                        </button>
                    </>
                )}
            </div>

            {/* Thumbnails - Mobile: Horizontal scrollable, Desktop: Grid */}
            {validImages.length > 1 && (
                <>
                    {/* Mobile: Horizontal scrollable thumbnails */}
                    <div className="md:hidden overflow-x-auto pb-2 -mx-4 px-4">
                        <div className="flex gap-3 min-w-max">
                            {validImages.map((image, index) => {
                                // Hide thumbnail if image failed to load
                                if (brokenImageUrls.has(image)) {
                                    return null;
                                }
                                return (
                                    <button
                                        key={`${image}-${index}`}
                                        onClick={() => setSelectedImage(index)}
                                        className={`flex-shrink-0 w-20 h-20 overflow-hidden border-2 transition-all ${
                                            selectedImage === index
                                                ? 'border-gray-900 shadow-md'
                                                : 'border-gray-300 active:border-gray-400'
                                        }`}
                                        aria-label={`View image ${index + 1}`}
                                    >
                                        <img
                                            src={image}
                                            alt={`${productName} thumbnail ${index + 1}`}
                                            className="w-full h-full object-cover"
                                            loading="lazy"
                                            onError={() => handleImageError(image)}
                                            onLoad={() => handleImageLoad(image)}
                                        />
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Desktop: Grid thumbnails */}
                    <div className="hidden md:grid grid-cols-4 gap-3 lg:gap-4">
                        {validImages.map((image, index) => {
                            // Hide thumbnail if image failed to load
                            if (brokenImageUrls.has(image)) {
                                return null;
                            }
                            return (
                                <button
                                    key={`${image}-${index}`}
                                    onClick={() => setSelectedImage(index)}
                                    className={`aspect-square overflow-hidden border-2 transition-all ${
                                        selectedImage === index
                                            ? 'border-gray-900 shadow-md'
                                            : 'border-gray-300 hover:border-gray-400'
                                    }`}
                                    aria-label={`View image ${index + 1}`}
                                >
                                    <img
                                        src={image}
                                        alt={`${productName} thumbnail ${index + 1}`}
                                        className="w-full h-full object-cover"
                                        loading="lazy"
                                        onError={() => handleImageError(image)}
                                        onLoad={() => handleImageLoad(image)}
                                    />
                                </button>
                            );
                        })}
                    </div>
                </>
            )}

        </div>
    );
}