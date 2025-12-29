'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useLanguage } from '@/context/LanguageContext';
import type { Category } from '@/types';

interface CategoryCardProps {
    category: Category;
    featured?: boolean;
}

export function CategoryCard({ category, featured = false }: CategoryCardProps) {
    const { t, lang } = useLanguage();
    const [imageError, setImageError] = useState(false);
    const [imageLoading, setImageLoading] = useState(true);
    
    const categoryName =
        typeof category.name === 'string'
            ? category.name
            : category.name?.[lang] || category.name?.bg || category.name?.en || 'Category';

    const categoryDescription =
        typeof category.description === 'string'
            ? category.description
            : category.description?.[lang] || category.description?.bg || category.description?.en || null;

    // Get placeholder image from Unsplash
    const getPlaceholderImage = (): string => {
        const placeholderImages = [
            'photo-1441986300917-64674bd600d8', // Fashion store
            'photo-1515886657613-9f3515b0c78f', // Fashion model
            'photo-1490481651871-ab68de25d43d', // Fashion style
            'photo-1515372039744-b8f02a3ae446', // Fashion clothing
            'photo-1483985988355-763728e1935b', // Fashion shopping
            'photo-1469334031218-e382a71b716b', // Fashion accessories
            'photo-1445205170230-053b83016050', // Fashion collection
            'photo-1515886657613-9f3515b0c78f', // Fashion model 2
        ];
        const imageIndex = category.id % placeholderImages.length;
        return `https://images.unsplash.com/${placeholderImages[imageIndex]}?w=800&h=1000&fit=crop&q=80`;
    };

    // Get image URL with proper fallback
    const getImageUrl = (): string => {
        // If image failed to load, use placeholder
        if (imageError) {
            return getPlaceholderImage();
        }
        
        // Try category.image first
        if (category.image && !category.image.includes('placeholder')) {
            return category.image;
        }
        
        // Use placeholder directly (no local images to try)
        return getPlaceholderImage();
    };

    const imageUrl = getImageUrl();

    return (
        <Link
            href={`/products?category=${category.slug}`}
            className="group relative flex flex-col h-full"
        >
            <article className="relative flex flex-col h-full border border-gray-200 md:border-0 bg-white md:bg-transparent shadow-sm md:shadow-none hover:shadow-md md:hover:shadow-none transition-shadow duration-300">
                {/* Category Image Container - Same style as ProductCard */}
                <div className="relative aspect-[3/4] bg-gray-50 overflow-hidden mb-4 md:mb-5">
                    {/* Loading Skeleton */}
                    {imageLoading && (
                        <div className="absolute inset-0 bg-gray-100 animate-pulse" />
                    )}
                    
                    {/* Category Image */}
                    <img
                        src={imageUrl}
                        alt={categoryName}
                        className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out ${
                            imageLoading ? 'opacity-0' : 'opacity-100'
                        } group-hover:scale-[1.02]`}
                        onLoad={() => setImageLoading(false)}
                        onError={() => {
                            if (!imageError) {
                                setImageError(true);
                                setImageLoading(false);
                            }
                        }}
                        loading="lazy"
                    />

                    {/* Featured Badge - Same style as ProductCard discount badge */}
                    {featured && (
                        <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm text-gray-900 text-[11px] md:text-xs font-normal px-3 md:px-3.5 py-1.5 tracking-wider uppercase border border-gray-300">
                            {t('categories.recommended')}
                        </div>
                    )}

                    {/* Hover Overlay - Very Subtle */}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/3 transition-colors duration-500 pointer-events-none" />
                </div>

                {/* Category Info - Same style as ProductCard */}
                <div className="flex flex-col flex-grow text-center">
                    {/* Category Name - Clean & Minimal */}
                    <h3 className="font-light text-sm md:text-base text-gray-900 mb-3 group-hover:text-gray-600 transition-colors duration-300 line-clamp-2 leading-relaxed tracking-normal">
                        {categoryName}
                    </h3>

                    {/* Category Description - Optional, only if featured */}
                    {featured && categoryDescription && (
                        <p className="text-xs md:text-sm text-gray-600 mb-3 line-clamp-2 font-light leading-relaxed">
                            {categoryDescription}
                        </p>
                    )}
                </div>
            </article>
        </Link>
    );
}
