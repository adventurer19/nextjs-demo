// src/components/layout/navigation/MobileMenu.tsx
'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { NavItem } from '@/types/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/hooks/useAuth';

interface MobileMenuProps {
    items: NavItem[];
}

export default function MobileMenu({ items }: MobileMenuProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [expandedItem, setExpandedItem] = useState<string | null>(null);
    const { user } = useAuth();
    const { t } = useLanguage();
    const router = useRouter();
    const menuRef = useRef<HTMLDivElement>(null);

    // Close menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent | TouchEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
            document.addEventListener('touchstart', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('touchstart', handleClickOutside);
        };
    }, [isOpen]);

    // Prevent body scroll when menu is open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }

        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    const handleWishlistClick = (e: React.MouseEvent) => {
        if (!user) {
            e.preventDefault();
            setIsOpen(false);
            router.push('/login');
        }
    };

    return (
        <div ref={menuRef}>
            {/* Menu Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="p-2 text-gray-700 hover:text-gray-900 touch-manipulation"
                aria-label="Toggle menu"
                aria-expanded={isOpen}
                style={{ WebkitTapHighlightColor: 'transparent' }}
            >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    {isOpen ? (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    ) : (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                    )}
                </svg>
            </button>

            {/* Mobile Menu Overlay */}
            {isOpen && (
                <>
                    <div
                        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 transition-opacity duration-300"
                        onClick={() => setIsOpen(false)}
                        aria-hidden="true"
                    />
                    <nav 
                        className="fixed top-[80px] left-0 right-0 bg-white border-b shadow-lg z-50 max-h-[calc(100vh-80px)] overflow-y-auto touch-pan-y"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <ul className="container py-4">
                            {items.map((item) => (
                                <li key={item.href} className="mb-1">
                                    {item.dropdown ? (
                                        <>
                                            {/* Item with Dropdown */}
                                            <button
                                                onClick={() => setExpandedItem(expandedItem === item.name ? null : item.name)}
                                                className="flex items-center justify-between w-full px-4 py-3 text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50 transition-colors touch-manipulation"
                                                style={{ WebkitTapHighlightColor: 'transparent' }}
                                            >
                                                {item.name}
                                                <svg
                                                    className={`w-5 h-5 transition-transform ${expandedItem === item.name ? 'rotate-180' : ''}`}
                                                    fill="none"
                                                    stroke="currentColor"
                                                    viewBox="0 0 24 24"
                                                >
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                                </svg>
                                            </button>

                                            {/* Dropdown Items */}
                                            {expandedItem === item.name && (
                                                <ul className="mt-1 ml-4 space-y-1">
                                                    {item.dropdown.map((subItem) => (
                                                        <li key={subItem.href}>
                                                            <Link
                                                                href={subItem.href}
                                                                onClick={() => setIsOpen(false)}
                                                                className="block px-4 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors touch-manipulation"
                                                                style={{ WebkitTapHighlightColor: 'transparent' }}
                                                            >
                                                                {subItem.name}
                                                            </Link>
                                                        </li>
                                                    ))}
                                                </ul>
                                            )}
                                        </>
                                    ) : (
                                        <Link
                                            href={item.href}
                                            onClick={() => setIsOpen(false)}
                                            className="block px-4 py-3 text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50 transition-colors touch-manipulation"
                                            style={{ WebkitTapHighlightColor: 'transparent' }}
                                        >
                                            {item.name}
                                        </Link>
                                    )}
                                </li>
                            ))}
                            
                            {/* Wishlist Link - Mobile Only (Only for authenticated users) */}
                            {user && (
                                <li className="mb-1 border-t border-gray-200 mt-2 pt-2">
                                    <Link
                                        href="/wishlist"
                                        onClick={() => setIsOpen(false)}
                                        className="flex items-center gap-3 px-4 py-3 text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50 transition-colors touch-manipulation"
                                        style={{ WebkitTapHighlightColor: 'transparent' }}
                                    >
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                        </svg>
                                        <span>{t('wishlist.title') || 'Wishlist'}</span>
                                    </Link>
                                </li>
                            )}
                        </ul>
                    </nav>
                </>
            )}
        </div>
    );
}