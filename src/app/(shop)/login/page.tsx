"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getOrCreateCartToken } from "@/lib/cartToken";
import { useLanguage } from "@/context/LanguageContext";
import { showToast } from "@/components/ui/ToastContainer";

export default function LoginPage() {
    const { t } = useLanguage();
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isCheckingAuth, setIsCheckingAuth] = useState(true);

    // Check if user is already logged in
    useEffect(() => {
        const checkAuth = async () => {
            try {
                const token = localStorage.getItem('auth_token');
                
                if (token) {
                    // Verify token is valid by checking user endpoint
                    const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';
                    const res = await fetch(`${apiBaseUrl}/user`, {
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'Accept': 'application/json',
                        },
                        cache: 'no-store',
                    });

                    if (res.ok) {
                        // User is already logged in, redirect to home
                        router.push('/');
                        return;
                    } else {
                        // Token is invalid, remove it
                        localStorage.removeItem('auth_token');
                    }
                }

                // Also check /api/auth/me as fallback
                const meRes = await fetch('/api/auth/me', { cache: 'no-store' });
                if (meRes.ok) {
                    const data = await meRes.json();
                    if (data.user) {
                        // User is already logged in, redirect to home
                        router.push('/');
                        return;
                    }
                }
            } catch (err) {
                // Error checking auth, continue to show login page
                console.error('Error checking auth:', err);
            } finally {
                setIsCheckingAuth(false);
            }
        };

        checkAuth();
    }, [router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);

        try {
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-Cart-Token": getOrCreateCartToken(),
                },
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.message || t('auth.invalid_credentials'));
                setIsLoading(false);
                return;
            }

            // Store token for axios Authorization header
            if (data?.token) {
                localStorage.setItem('auth_token', data.token);
                // Dispatch event за да се обновят другите компоненти (header)
                window.dispatchEvent(new Event('auth-state-change'));
            }

            // Show success toast - check if user is new
            const userName = data?.user?.name || '';
            const ordersCount = data?.user?.orders_count || 0;
            const isNewUser = ordersCount === 0;
            
            let welcomeMessage;
            if (userName) {
                welcomeMessage = isNewUser
                    ? t('auth.login_success_first_time', { name: userName })
                    : t('auth.login_success_welcome', { name: userName });
            } else {
                welcomeMessage = isNewUser
                    ? t('auth.login_success_first_time_simple')
                    : t('auth.login_success');
            }
            showToast(welcomeMessage, 'success');

            // Reset loading state
            setIsLoading(false);

            // Small delay to ensure state updates and toast is visible
            await new Promise(resolve => setTimeout(resolve, 100));

            // Redirect after successful login with welcome parameter
            // Use window.location for reliable redirect
            window.location.href = '/?welcome=true';
        } catch (err) {
            setError(t('auth.login_error'));
            setIsLoading(false);
        }
    };

    // Show loading state while checking authentication
    if (isCheckingAuth) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
                    <p className="mt-4 text-gray-600 font-light">{t('auth.loading') || 'Loading...'}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8">
                {/* Header - Elegant Typography */}
                <div className="text-center">
                    <h2 className="text-3xl md:text-4xl lg:text-5xl font-light text-gray-900 mb-4 tracking-tight">
                        {t('auth.login_title')}
                    </h2>
                    <p className="text-base md:text-lg text-gray-600 font-light">
                        {t('auth.login_subtitle').split(' ').slice(0, -2).join(' ')}{' '}
                        <Link
                            href="/register"
                            className="font-normal text-gray-900 hover:text-gray-700 underline underline-offset-4 transition-colors"
                        >
                            {t('auth.login_subtitle').split(' ').slice(-2).join(' ')}
                        </Link>
                    </p>
                </div>

                {/* Form - Sharp Design */}
                <form className="mt-10 space-y-6" onSubmit={handleSubmit}>
                    {/* Error Message - Sharp Design */}
                    {error && (
                        <div className="bg-white border-2 border-gray-300 px-4 py-3 text-gray-900 text-sm font-light">
                            {error}
                        </div>
                    )}

                    <div className="space-y-6">
                        {/* Email Input - Sharp Design */}
                        <div>
                            <label htmlFor="email" className="block text-sm font-light text-gray-900 mb-2">
                                {t('auth.email')}
                            </label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="block w-full px-4 py-3 border-2 border-gray-300 bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:border-gray-900 transition-colors duration-300 font-light"
                                placeholder={t('auth.email_placeholder')}
                            />
                        </div>

                        {/* Password Input - Sharp Design */}
                        <div>
                            <label htmlFor="password" className="block text-sm font-light text-gray-900 mb-2">
                                {t('auth.password')}
                            </label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                autoComplete="current-password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="block w-full px-4 py-3 border-2 border-gray-300 bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:border-gray-900 transition-colors duration-300 font-light"
                                placeholder={t('auth.password_placeholder')}
                            />
                        </div>
                    </div>

                    {/* Forgot Password Link */}
                    <div className="text-right">
                        <Link
                            href="/forgot-password"
                            className="text-sm text-gray-600 hover:text-gray-900 font-light underline underline-offset-4 transition-colors"
                        >
                            {t('auth.forgot_password')}
                        </Link>
                    </div>

                    {/* Submit Button - Sharp Design */}
                    <div>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full flex justify-center items-center py-4 px-6 border-2 border-gray-900 bg-gray-900 text-white font-light hover:bg-gray-800 active:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 min-h-[52px]"
                        >
                            {isLoading ? (
                                <span className="flex items-center gap-2">
                                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    {t('auth.login_loading')}
                                </span>
                            ) : (
                                t('auth.login_button')
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
