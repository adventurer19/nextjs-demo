// src/components/layout/header/SearchBar.tsx
'use client';

import { useState, useTransition, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { cn } from '@/lib/utils/cn';
import { productsApi } from '@/lib/api/products';
import type { Product } from '@/types/index';

interface SearchBarProps {
    onSearch?: () => void;
    onClose?: () => void;
    autoFocus?: boolean;
}

export default function SearchBar({ onSearch, onClose, autoFocus = false }: SearchBarProps = {}) {
    const { t, lang } = useLanguage();
    const [query, setQuery] = useState('');
    const [suggestions, setSuggestions] = useState<Product[]>([]);
    const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [selectedIndex, setSelectedIndex] = useState(-1);
    const [isPending, startTransition] = useTransition();
    const router = useRouter();
    const inputRef = useRef<HTMLInputElement>(null);
    const suggestionsRef = useRef<HTMLDivElement>(null);
    const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

    // Auto-focus on mount if requested (for mobile)
    useEffect(() => {
        if (autoFocus && inputRef.current) {
            // Small delay to ensure the element is fully rendered
            setTimeout(() => {
                inputRef.current?.focus();
            }, 100);
        }
    }, [autoFocus]);

    // Fetch autocomplete suggestions
    const fetchSuggestions = useCallback(async (searchQuery: string) => {
        if (!searchQuery.trim() || searchQuery.length < 2) {
            setSuggestions([]);
            setShowSuggestions(false);
            return;
        }

        setIsLoadingSuggestions(true);
        try {
            const result = await productsApi.search(searchQuery, { per_page: 5 });
            setSuggestions(result.data || []);
            setShowSuggestions(result.data && result.data.length > 0);
            setSelectedIndex(-1);
        } catch (error) {
            console.error('Error fetching suggestions:', error);
            setSuggestions([]);
            setShowSuggestions(false);
        } finally {
            setIsLoadingSuggestions(false);
        }
    }, []);

    // Debounced search
    useEffect(() => {
        if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current);
        }

        debounceTimerRef.current = setTimeout(() => {
            fetchSuggestions(query);
        }, 300); // 300ms debounce

        return () => {
            if (debounceTimerRef.current) {
                clearTimeout(debounceTimerRef.current);
            }
        };
    }, [query, fetchSuggestions]);

    // Close suggestions when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                suggestionsRef.current &&
                !suggestionsRef.current.contains(event.target as Node) &&
                inputRef.current &&
                !inputRef.current.contains(event.target as Node)
            ) {
                setShowSuggestions(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (!query.trim()) return;

        setShowSuggestions(false);
        startTransition(() => {
            router.push(`/products?search=${encodeURIComponent(query)}`);
            onSearch?.();
            onClose?.();
        });
    };

    const handleSuggestionClick = (product: Product) => {
        setQuery('');
        setShowSuggestions(false);
        router.push(`/products/${product.slug}`);
        onClose?.();
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (!showSuggestions || suggestions.length === 0) {
            if (e.key === 'Enter') {
                handleSearch(e);
            }
            return;
        }

        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                setSelectedIndex((prev) => 
                    prev < suggestions.length - 1 ? prev + 1 : prev
                );
                break;
            case 'ArrowUp':
                e.preventDefault();
                setSelectedIndex((prev) => (prev > 0 ? prev - 1 : -1));
                break;
            case 'Enter':
                e.preventDefault();
                if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
                    handleSuggestionClick(suggestions[selectedIndex]);
                } else {
                    handleSearch(e);
                }
                break;
            case 'Escape':
                setShowSuggestions(false);
                setSelectedIndex(-1);
                break;
        }
    };

    const getProductName = (product: Product) => {
        if (typeof product.name === 'string') return product.name;
        return product.name?.[lang] || product.name?.bg || product.name?.en || 'Product';
    };

    return (
        <div className="relative w-full" onClick={(e) => e.stopPropagation()}>
            <form onSubmit={handleSearch} className="relative w-full" autoComplete="off">
                <input
                    ref={inputRef}
                    type="search"
                    value={query}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setShowSuggestions(true);
                    }}
                    onKeyDown={handleKeyDown}
                    onFocus={() => {
                        if (suggestions.length > 0) {
                            setShowSuggestions(true);
                        }
                    }}
                    placeholder={t('general.search_placeholder') || 'Търси продукти...'}
                    autoComplete="off"
                    className={cn(
                        "w-full h-12 pl-4 pr-12 border-2 border-gray-300 rounded-none",
                        "hover:border-gray-400",
                        "focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-gray-900",
                        "transition-all duration-200 text-base",
                        "touch-manipulation",
                        isPending && "opacity-50 cursor-wait"
                    )}
                    style={{ WebkitTapHighlightColor: 'transparent', borderRadius: 0 }}
                />
                <button
                    type="submit"
                    disabled={isPending || !query.trim()}
                    className={cn(
                        "absolute right-3 top-1/2 -translate-y-1/2 p-2",
                        "text-gray-400 hover:text-gray-900 hover:bg-gray-100",
                        "transition-all duration-200 touch-manipulation",
                        "disabled:opacity-50 disabled:cursor-not-allowed",
                        query.trim() && "text-gray-900"
                    )}
                    style={{ WebkitTapHighlightColor: 'transparent' }}
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                </button>
                {query && (
                    <button
                        type="button"
                        onClick={() => {
                            setQuery('');
                            setSuggestions([]);
                            setShowSuggestions(false);
                            inputRef.current?.focus();
                        }}
                        className="absolute right-12 top-1/2 -translate-y-1/2 p-1.5 text-gray-400 hover:text-gray-900 hover:bg-gray-100 transition-all duration-200 touch-manipulation"
                        style={{ WebkitTapHighlightColor: 'transparent' }}
                        aria-label="Clear search"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                )}
            </form>

            {/* Autocomplete Suggestions Dropdown */}
            {showSuggestions && (query.length >= 2) && (
                <div
                    ref={suggestionsRef}
                    className="absolute top-full left-0 right-0 mt-1 bg-white border-2 border-gray-300 shadow-lg z-50 max-h-96 overflow-y-auto"
                >
                    {isLoadingSuggestions ? (
                        <div className="p-4 text-center text-gray-500">
                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900 mx-auto"></div>
                        </div>
                    ) : suggestions.length > 0 ? (
                        <ul className="py-2">
                            {suggestions.map((product, index) => (
                                <li key={product.id}>
                                    <button
                                        type="button"
                                        onClick={() => handleSuggestionClick(product)}
                                        className={cn(
                                            "w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors",
                                            "flex items-center gap-3",
                                            selectedIndex === index && "bg-gray-50"
                                        )}
                                    >
                                        {product.images && product.images.length > 0 && (
                                            <img
                                                src={product.images[0]}
                                                alt={getProductName(product)}
                                                className="w-12 h-12 object-cover flex-shrink-0"
                                            />
                                        )}
                                        <div className="flex-1 min-w-0">
                                            <div className="font-medium text-gray-900 truncate">
                                                {getProductName(product)}
                                            </div>
                                            {product.categories && product.categories.length > 0 && (
                                                <div className="text-sm text-gray-500 truncate">
                                                    {typeof product.categories[0].name === 'string' 
                                                        ? product.categories[0].name 
                                                        : product.categories[0].name?.[lang] || product.categories[0].name?.bg || product.categories[0].name?.en || ''}
                                                </div>
                                            )}
                                        </div>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    ) : query.length >= 2 ? (
                        <div className="p-4 text-center text-gray-500">
                            {t('general.no_results') || 'Няма намерени продукти'}
                        </div>
                    ) : null}
                </div>
            )}
        </div>
    );
}