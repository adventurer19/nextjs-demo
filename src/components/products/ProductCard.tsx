'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useLanguage } from '@/context/LanguageContext';
import type { Product } from '@/types';
import { formatDualCurrency } from '@/lib/utils/price';

export default function ProductCard({ product }: { product: Product }) {
    const { t, lang } = useLanguage();
    const [imageError, setImageError] = useState(false);
    const [imageLoading, setImageLoading] = useState<Record<string, boolean>>({});
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [isHovered, setIsHovered] = useState(false);
    const [loadedImages, setLoadedImages] = useState<string[]>([]);
    const [brokenImages, setBrokenImages] = useState<Set<string>>(new Set());
    const [touchStart, setTouchStart] = useState<{ x: number; y: number; time: number } | null>(null);
    const [touchEnd, setTouchEnd] = useState<{ x: number; y: number } | null>(null);
    const [isSwiping, setIsSwiping] = useState(false);
    const [longPressTimer, setLongPressTimer] = useState<NodeJS.Timeout | null>(null);
    const [isLongPressing, setIsLongPressing] = useState(false);
    
    // Get product name with language support
    const productName =
        typeof product.name === 'string'
            ? product.name
            : product.name?.[lang] || product.name?.bg || product.name?.en || 'Product';

    // Get all valid image URLs
    // IMPORTANT: Use images array as the single source of truth
    // primary_image is just a reference to one of the images in the array, not a separate image
    const allImages = useMemo(() => {
        // Helper to normalize URL for comparison
        const normalizeUrl = (url: string): string => {
            return url.trim().replace(/\/$/, '').split('?')[0].toLowerCase();
        };
        
        // Helper to check if image is valid
        const isValidImage = (img: string | null | undefined): boolean => {
            return !!img && 
                img.trim() !== '' && 
                !img.includes('placeholder') &&
                img !== 'null';
        };

        // Step 1: Collect all unique images from images array (this is the source of truth)
        const imagesMap = new Map<string, string>(); // normalized URL -> original URL
        const imagesList: string[] = [];
        
        if (product.images && Array.isArray(product.images) && product.images.length > 0) {
            product.images.forEach((img) => {
                if (isValidImage(img) && typeof img === 'string') {
                    const normalized = normalizeUrl(img);
                    if (!imagesMap.has(normalized)) {
                        imagesMap.set(normalized, img);
                        imagesList.push(img);
                    }
                }
            });
        }
        
        // Step 2: If we have images array, use it as the source
        if (imagesList.length > 0) {
            // Find which image in the array matches primary_image (if any)
            let primaryImageIndex = -1;
            if (product.primary_image && isValidImage(product.primary_image)) {
                const normalizedPrimary = normalizeUrl(product.primary_image);
                primaryImageIndex = imagesList.findIndex(img => normalizeUrl(img) === normalizedPrimary);
            }
            
            // Reorder: put primary_image first if it exists in the array
            if (primaryImageIndex >= 0) {
                const reordered = [imagesList[primaryImageIndex], ...imagesList.filter((_, i) => i !== primaryImageIndex)];
                return reordered;
            }
            
            // primary_image not in array, return images as-is
            return imagesList;
        }
        
        // Step 3: No images array - use primary_image or thumbnail as fallback
        const fallbackImages: string[] = [];
        if (isValidImage(product.primary_image)) {
            fallbackImages.push(product.primary_image);
        }
        if (fallbackImages.length === 0 && isValidImage(product.thumbnail) && product.thumbnail) {
            fallbackImages.push(product.thumbnail);
        }
        
        return fallbackImages;
    }, [product.primary_image, product.images, product.thumbnail]);

    // Filter out broken images
    // Filter out broken images
    // Backend now returns only existing images (verified first image, then sequential)
    // So we just filter out any that fail to load in the frontend
    const validImages = useMemo(() => {
        return allImages.filter(img => !brokenImages.has(img));
    }, [allImages, brokenImages]);

    // Adjust current image index when broken images are filtered out
    useEffect(() => {
        if (brokenImages.size > 0 && currentImageIndex >= validImages.length) {
            setCurrentImageIndex(Math.max(0, validImages.length - 1));
        }
    }, [brokenImages.size, validImages.length, currentImageIndex]);

    const hasMultipleImages = validImages.length > 1;
    
    // Ensure currentImageIndex is always 0 if there's only one image
    useEffect(() => {
        if (!hasMultipleImages && currentImageIndex !== 0) {
            setCurrentImageIndex(0);
        }
    }, [hasMultipleImages, currentImageIndex]);
    
    // Ensure currentImageIndex doesn't exceed array bounds
    useEffect(() => {
        if (validImages.length > 0 && currentImageIndex >= validImages.length) {
            setCurrentImageIndex(0);
        }
        // Also ensure index is never negative
        if (currentImageIndex < 0) {
            setCurrentImageIndex(0);
        }
    }, [currentImageIndex, validImages.length]);
    
    // Calculate current image URL (must be before handleImageError)
    const currentImageUrl = validImages[currentImageIndex] || validImages[0] || null;
    
    // Handle image load error
    const handleImageError = useCallback((imageUrl: string) => {
        setBrokenImages(prev => {
            const newSet = new Set(prev);
            newSet.add(imageUrl);
            return newSet;
        });
        // Only set global error if this is the current image
        if (currentImageUrl === imageUrl) {
            setImageError(true);
        }
    }, [currentImageUrl]);
    
    // Reset imageError when image changes to allow new image to load
    useEffect(() => {
        if (currentImageUrl) {
            setImageError(false);
        }
    }, [currentImageUrl]);
    
    // Check if current image is broken
    const isCurrentImageBroken = currentImageUrl ? brokenImages.has(currentImageUrl) : true;
    const hasValidImage = currentImageUrl && !isCurrentImageBroken;
    
    // Check if current image is already loaded (if loaded, show immediately; otherwise check loading state)
    const isCurrentImageLoaded = currentImageUrl ? loadedImages.includes(currentImageUrl) : false;
    const isLoading = currentImageUrl 
        ? !isCurrentImageLoaded && imageLoading[currentImageUrl] !== false
        : false;

    // Auto-rotate images every 2 seconds ONLY when hovered (desktop only)
    useEffect(() => {
        if (!hasMultipleImages || !isHovered) return;
        // Only auto-rotate on desktop (not on touch devices)
        if (window.matchMedia('(pointer: fine)').matches) {
            const interval = setInterval(() => {
                setCurrentImageIndex((prev) => (prev + 1) % validImages.length);
            }, 2000);
            return () => clearInterval(interval);
        }
    }, [hasMultipleImages, isHovered, validImages.length]);

    // Touch handlers for mobile swipe and long press
    const minSwipeDistance = 50;
    const longPressDelay = 800; // 800ms for long press

    const handleTouchStart = (e: React.TouchEvent) => {
        const touch = e.targetTouches[0];
        const startData = {
            x: touch.clientX,
            y: touch.clientY,
            time: Date.now(),
        };
        setTouchStart(startData);
        setTouchEnd(null);
        setIsSwiping(false);
        setIsLongPressing(false);

        // Only set up long press if there are multiple images
        if (hasMultipleImages && validImages.length > 1) {
            const timer = setTimeout(() => {
                setIsLongPressing(true);
                // Start auto-rotating images
                const autoRotateInterval = setInterval(() => {
                    setCurrentImageIndex((prev) => (prev + 1) % validImages.length);
                }, 1500); // Change image every 1.5 seconds
                
                // Store interval ID to clear it later
                (e.currentTarget as any).__autoRotateInterval = autoRotateInterval;
            }, longPressDelay);
            setLongPressTimer(timer);
        }
    };

    const handleTouchMove = (e: React.TouchEvent) => {
        if (!touchStart) return;
        
        const touch = e.targetTouches[0];
        const currentData = {
            x: touch.clientX,
            y: touch.clientY,
        };
        setTouchEnd(currentData);

        // Calculate movement
        const deltaX = Math.abs(currentData.x - touchStart.x);
        const deltaY = Math.abs(currentData.y - touchStart.y);

        // If horizontal movement is significant, it's a swipe
        if (deltaX > 10 && deltaX > deltaY && hasMultipleImages && validImages.length > 1) {
            setIsSwiping(true);
            // Cancel long press if user is swiping
            if (longPressTimer) {
                clearTimeout(longPressTimer);
                setLongPressTimer(null);
            }
            if (isLongPressing) {
                setIsLongPressing(false);
                const interval = (e.currentTarget as any).__autoRotateInterval;
                if (interval) {
                    clearInterval(interval);
                    delete (e.currentTarget as any).__autoRotateInterval;
                }
            }
        }
    };

    const handleTouchEnd = (e: React.TouchEvent) => {
        const target = e.currentTarget as HTMLElement;
        
        // Clear long press timer
        if (longPressTimer) {
            clearTimeout(longPressTimer);
            setLongPressTimer(null);
        }

        // Stop auto-rotation if it was active
        if (isLongPressing) {
            setIsLongPressing(false);
            const interval = (target as any).__autoRotateInterval;
            if (interval) {
                clearInterval(interval);
                delete (target as any).__autoRotateInterval;
            }
        }

        // Only process swipe if we have valid touch data
        if (!touchStart || !touchEnd) {
            setTouchStart(null);
            setTouchEnd(null);
            setIsSwiping(false);
            return;
        }

        // Calculate swipe distance
        const distance = touchStart.x - touchEnd.x;
        const isLeftSwipe = distance > minSwipeDistance;
        const isRightSwipe = distance < -minSwipeDistance;

        // Only process swipe if there are multiple images and we detected a significant swipe
        if (hasMultipleImages && validImages.length > 1 && isSwiping && (isLeftSwipe || isRightSwipe)) {
            e.preventDefault();
            e.stopPropagation();
            
            if (isLeftSwipe) {
                setCurrentImageIndex((prev) => (prev + 1) % validImages.length);
            } else if (isRightSwipe) {
                setCurrentImageIndex((prev) => (prev - 1 + validImages.length) % validImages.length);
            }
        }
        
        // Reset touch state
        setTouchStart(null);
        setTouchEnd(null);
        setIsSwiping(false);
    };

    // Cleanup long press timer on unmount
    useEffect(() => {
        return () => {
            if (longPressTimer) {
                clearTimeout(longPressTimer);
            }
        };
    }, [longPressTimer]);

    // Preload next image for smoother transitions and verify it exists
    useEffect(() => {
        if (!hasMultipleImages || !currentImageUrl) return;

        // Preload next image
        const nextIndex = (currentImageIndex + 1) % validImages.length;
        const nextImageUrl = validImages[nextIndex];
        
        if (nextImageUrl && !loadedImages.includes(nextImageUrl)) {
            const img = new window.Image();
            img.src = nextImageUrl;
            img.onload = () => {
                setLoadedImages((prev) => {
                    if (!prev.includes(nextImageUrl)) {
                        return [...prev, nextImageUrl];
                    }
                    return prev;
                });
            };
            img.onerror = () => {
                // Mark as broken if fails to load
                setBrokenImages((prev) => {
                    const newSet = new Set(prev);
                    newSet.add(nextImageUrl);
                    return newSet;
                });
            };
        }
    }, [currentImageIndex, hasMultipleImages, validImages, loadedImages, currentImageUrl]);

    // Navigation functions
    const goToPrevious = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setCurrentImageIndex((prev) => (prev - 1 + validImages.length) % validImages.length);
    };

    const goToNext = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setCurrentImageIndex((prev) => (prev + 1) % validImages.length);
    };

    const goToImage = (index: number) => {
        if (index !== currentImageIndex) {
            setCurrentImageIndex(index);
        }
    };

    // Price calculation
    const price = Number(product.final_price ?? product.price) || 0;
    const comparePrice = Number(product.compare_at_price ?? product.sale_price) || null;
    const hasDiscount = comparePrice && comparePrice > price;
    const discountPercent = product.discount_percentage || (hasDiscount ? Math.round(((comparePrice - price) / comparePrice) * 100) : 0);

    return (
        <Link
            href={`/products/${product.slug}`}
            className="group relative flex flex-col h-full w-full"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => {
                setIsHovered(false);
                setCurrentImageIndex(0); // Reset to first image when leaving
            }}
        >
            <article className="relative flex flex-col h-full w-full">
                {/* Product Image Container - Sharp, Clean Design */}
                <div 
                    className={`relative w-full aspect-[3/4] flex-shrink-0 bg-gray-50 overflow-hidden mb-4 md:mb-5 ${hasMultipleImages ? 'touch-pan-y' : ''}`}
                    onTouchStart={hasMultipleImages ? handleTouchStart : undefined}
                    onTouchMove={hasMultipleImages ? handleTouchMove : undefined}
                    onTouchEnd={hasMultipleImages ? handleTouchEnd : undefined}
                >
                    {hasValidImage ? (
                        <>
                            {/* Loading Skeleton */}
                            {isLoading && (
                                <div className="absolute inset-0 bg-gray-100 animate-pulse z-0" />
                            )}
                            
                            {/* Product Image - Optimized with Next.js Image */}
                            <Image
                                key={`${product.id}-${currentImageIndex}`}
                                src={currentImageUrl}
                                alt={`${productName} - Image ${currentImageIndex + 1}`}
                                fill
                                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                                className={`object-cover transition-all duration-500 ease-in-out ${
                                    isLoading ? 'opacity-0' : 'opacity-100'
                                } group-hover:scale-[1.02]`}
                                onLoad={() => {
                                    if (!loadedImages.includes(currentImageUrl)) {
                                        setLoadedImages((prev) => [...prev, currentImageUrl]);
                                    }
                                    setImageLoading((prev) => ({ ...prev, [currentImageUrl]: false }));
                                }}
                                onError={() => {
                                    if (currentImageUrl) {
                                        handleImageError(currentImageUrl);
                                        setImageLoading((prev) => ({ ...prev, [currentImageUrl]: false }));
                                    }
                                }}
                                // Lazy load all images for better performance (don't block page render)
                                loading="lazy"
                                // Don't optimize CloudFront/S3 images (already optimized via CDN)
                                // Disable optimization for CloudFront/S3 images to avoid 403 errors
                                unoptimized={currentImageUrl.includes('cloudfront.net') || currentImageUrl.includes('amazonaws.com')}
                                // Decode images asynchronously to not block main thread
                                decoding="async"
                                quality={85}
                            />

                            {/* Navigation Arrows - Desktop only */}
                            {hasMultipleImages && (
                                <>
                                    <button
                                        onClick={goToPrevious}
                                        className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 bg-white/95 hover:bg-white backdrop-blur-sm text-gray-900 w-10 h-10 items-center justify-center shadow-sm transition-all duration-300 hover:shadow-md opacity-0 group-hover:opacity-100 z-20 border border-gray-300"
                                        aria-label={t('common.previous')}
                                        onMouseEnter={(e) => e.stopPropagation()}
                                    >
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19l-7-7 7-7" />
                                        </svg>
                                    </button>
                                    <button
                                        onClick={goToNext}
                                        className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 bg-white/95 hover:bg-white backdrop-blur-sm text-gray-900 w-10 h-10 items-center justify-center shadow-sm transition-all duration-300 hover:shadow-md opacity-0 group-hover:opacity-100 z-20 border border-gray-300"
                                        aria-label={t('common.next')}
                                        onMouseEnter={(e) => e.stopPropagation()}
                                    >
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" />
                                        </svg>
                                    </button>
                                </>
                            )}


                            {/* Elegant Discount Badge - Sharp Design */}
                            {discountPercent > 0 && (
                                <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm text-gray-900 text-[11px] md:text-xs font-normal px-3 md:px-3.5 py-1.5 tracking-wider uppercase border border-gray-300 z-10">
                                    -{discountPercent}%
                                </div>
                            )}

                            {/* Low Stock Badge - Sharp */}
                            {product.is_low_stock && product.is_in_stock && (
                                <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm text-amber-900 text-[11px] md:text-xs font-normal px-3 md:px-3.5 py-1.5 border border-amber-200 z-10">
                                    {t('product.low_stock', { count: String(product.stock_quantity ?? '') })}
                                </div>
                            )}

                            {/* Out of Stock Overlay - Elegant */}
                            {!product.is_in_stock && (
                                <div className="absolute inset-0 bg-white/95 backdrop-blur-[2px] flex items-center justify-center z-10">
                                    <div className="text-center px-4">
                                        <div className="w-12 h-12 border-2 border-gray-300 flex items-center justify-center mx-auto mb-2">
                                            <svg
                                                className="w-6 h-6 text-gray-400"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={1.5}
                                                    d="M6 18L18 6M6 6l12 12"
                                                />
                                            </svg>
                                        </div>
                                        <span className="text-gray-600 text-xs md:text-sm font-medium uppercase tracking-wide">
                                            {t('product.out_of_stock')}
                                        </span>
                                    </div>
                                </div>
                            )}

                            {/* Hover Overlay - Very Subtle */}
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/3 transition-colors duration-500 pointer-events-none" />
                        </>
                    ) : (
                        /* Placeholder - Minimal */
                        <div className="w-full h-full flex items-center justify-center bg-gray-50">
                            <svg
                                className="w-10 h-10 md:w-12 md:h-12 text-gray-300"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={1}
                                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                                />
                            </svg>
                        </div>
                    )}
                </div>

                {/* Product Info - Elegant Typography */}
                <div className="flex flex-col flex-grow">
                    {/* Product Name - Clean & Minimal */}
                    <h3 className="font-light text-sm md:text-base text-gray-900 mb-3 group-hover:text-gray-600 transition-colors duration-300 line-clamp-2 leading-relaxed tracking-normal">
                        {productName}
                    </h3>

                    {/* Price Section - Elegant & Minimal */}
                    <div className="mt-auto flex flex-col gap-1.5">
                        <div className="flex items-baseline gap-3">
                            {hasDiscount ? (
                            <>
                                    <span className="text-base md:text-lg font-light text-gray-900 tracking-normal">
                                        {formatDualCurrency(price)}
                                </span>
                                    <span className="text-xs md:text-sm text-gray-400 line-through font-extralight">
                                        {formatDualCurrency(comparePrice || 0)}
                                </span>
                            </>
                        ) : (
                                <span className="text-base md:text-lg font-light text-gray-900 tracking-normal">
                                    {formatDualCurrency(price)}
                                </span>
                            )}
                        </div>
                        
                        {/* Save Amount - Clear & Visible */}
                        {hasDiscount && (
                            <span className="text-xs text-gray-600 font-medium tracking-normal">
                                {t('product.save_amount', { amount: ((comparePrice || 0) - price).toFixed(2) })}
                            </span>
                        )}
                    </div>
                </div>
            </article>
        </Link>
    );
}
