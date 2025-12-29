'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/hooks/useAuth';

export default function WelcomeBanner() {
    const { t } = useLanguage();
    const searchParams = useSearchParams();
    const router = useRouter();
    const { user } = useAuth();
    const [isVisible, setIsVisible] = useState(false);
    const welcomeParam = searchParams.get('welcome');

    // Determine if user is new (no orders or registered recently)
    const isNewUser = user && (
        (user.orders_count === 0 || !user.orders_count) ||
        (user.created_at && new Date(user.created_at) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000))
    );

    useEffect(() => {
        // Show banner if welcome param is present and user is logged in
        if (welcomeParam === 'true' && user) {
            setIsVisible(true);
            
            // Remove welcome param from URL after showing
            const newSearchParams = new URLSearchParams(searchParams.toString());
            newSearchParams.delete('welcome');
            const newUrl = newSearchParams.toString() 
                ? `${window.location.pathname}?${newSearchParams.toString()}`
                : window.location.pathname;
            router.replace(newUrl, { scroll: false });
            
            // Auto-hide after 8 seconds
            const timer = setTimeout(() => {
                setIsVisible(false);
            }, 8000);

            return () => clearTimeout(timer);
        }
    }, [welcomeParam, user, searchParams, router]);

    if (!isVisible || !user) return null;

    const userName = typeof user.name === 'string' 
        ? user.name 
        : (user.name && typeof user.name === 'object' 
            ? (user.name.bg || user.name.en || '')
            : '');

    return (
        <div className="relative bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 text-white">
            {/* Decorative Pattern Overlay */}
            <div className="absolute inset-0 opacity-5 bg-[radial-gradient(circle_at_50%_50%,_rgba(255,255,255,1)_1px,_transparent_1px)] bg-[length:30px_30px]" />
            
            <div className="relative z-10 container px-4 md:px-6 lg:px-8 max-w-7xl mx-auto py-6 md:py-8">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4 md:gap-6">
                    {/* Welcome Message */}
                    <div className="flex-1 text-center md:text-left">
                        <h2 className="text-xl md:text-2xl lg:text-3xl font-light mb-2 tracking-tight">
                            {isNewUser 
                                ? t('auth.welcome_first_time', { name: userName })
                                : t('auth.welcome_back', { name: userName })
                            }
                        </h2>
                        <p className="text-sm md:text-base text-gray-300 font-light">
                            {isNewUser
                                ? t('auth.welcome_message_first_time')
                                : t('auth.welcome_message')
                            }
                        </p>
                    </div>

                    {/* CTA Buttons */}
                    <div className="flex flex-col sm:flex-row gap-3 md:gap-4">
                        <Link
                            href="/products"
                            className="px-6 py-3 bg-white text-gray-900 font-light hover:bg-gray-100 transition-colors duration-300 border-2 border-white text-center min-w-[160px]"
                        >
                            {t('auth.start_shopping')}
                        </Link>
                        <Link
                            href="/account"
                            className="px-6 py-3 border-2 border-white text-white font-light hover:bg-white/10 transition-colors duration-300 text-center min-w-[160px]"
                        >
                            {t('auth.view_account')}
                        </Link>
                    </div>
                </div>
            </div>

            {/* Close Button */}
            <button
                onClick={() => setIsVisible(false)}
                className="absolute top-4 right-4 md:top-6 md:right-6 text-white/70 hover:text-white transition-colors"
                aria-label={t('common.close')}
            >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        </div>
    );
}

