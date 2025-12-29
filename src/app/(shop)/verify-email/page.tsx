"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";

export default function VerifyEmailPage() {
    const { t, lang } = useLanguage();
    const searchParams = useSearchParams();
    const router = useRouter();
    const [status, setStatus] = useState<'verifying' | 'success' | 'error' | 'expired'>('verifying');
    const [message, setMessage] = useState<string>('');

    useEffect(() => {
        const verifyEmail = async () => {
            const id = searchParams.get('id');
            const hash = searchParams.get('hash');
            const signature = searchParams.get('signature');
            const expires = searchParams.get('expires');

            if (!id || !hash || !signature || !expires) {
                setStatus('error');
                setMessage(t('auth.verify_email_invalid_link') || 'Invalid verification link');
                return;
            }

            // Check if link is expired
            const expiresTimestamp = parseInt(expires);
            if (Date.now() / 1000 > expiresTimestamp) {
                setStatus('expired');
                setMessage(t('auth.verify_email_expired') || 'Verification link has expired');
                return;
            }

            try {
                // Build verification URL with all query parameters
                // IMPORTANT: expires must come before signature for Laravel's signed middleware
                const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';
                const verifyUrl = new URL(`${apiBaseUrl}/verify-email/${id}/${hash}`);
                verifyUrl.searchParams.set('expires', expires);
                verifyUrl.searchParams.set('signature', signature);

                const res = await fetch(verifyUrl.toString(), {
                    method: 'GET',
                    headers: {
                        'Accept': 'application/json',
                    },
                });

                const data = await res.json();

                if (res.ok) {
                    // Backend returns: { data: { message, verified, token, user, already_verified } }
                    const responseData = data.data || data;
                    
                    // Check if email was already verified
                    if (responseData.already_verified) {
                        // Redirect to home page if email is already verified
                        router.push('/');
                        return;
                    } else {
                        setStatus('success');
                        const message = responseData.message || t('auth.verify_email_success') || 'Email verified successfully!';
                        setMessage(message);
                        
                        // Store token and log user in automatically (only if newly verified)
                        const token = responseData.token;
                        if (token) {
                            // Store token in localStorage (header will read from here)
                            localStorage.setItem('auth_token', token);
                            
                            // Store user data if available
                            const user = responseData.user;
                            if (user) {
                                localStorage.setItem('user_data', JSON.stringify(user));
                            }
                            
                            // Force header to reload user data immediately
                            // Header now reads directly from localStorage, so this should work
                            window.dispatchEvent(new Event('auth-state-change'));
                            
                            // Also trigger after a short delay to ensure components have time to process
                            setTimeout(() => {
                                window.dispatchEvent(new Event('auth-state-change'));
                            }, 100);
                        } else {
                            console.warn('No token received from verification response', responseData);
                        }
                    }
                    
                    // No automatic redirect - user can choose where to go
                } else {
                    setStatus('error');
                    setMessage(data.message || data.error?.message || t('auth.verify_email_error') || 'Failed to verify email');
                }
            } catch (err) {
                setStatus('error');
                setMessage(t('auth.verify_email_error') || 'An error occurred while verifying your email');
            }
        };

        verifyEmail();
    }, [searchParams, t, router]);

    return (
        <div className="min-h-screen bg-white flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8 text-center">
                {status === 'verifying' && (
                    <>
                        <div className="flex justify-center">
                            <svg className="animate-spin h-12 w-12 text-gray-900" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                        </div>
                        <h2 className="text-2xl md:text-3xl font-light text-gray-900 mb-4">
                            {t('auth.verify_email_verifying') || 'Verifying your email...'}
                        </h2>
                        <p className="text-gray-600 font-light">
                            {t('auth.verify_email_please_wait') || 'Please wait while we verify your email address.'}
                        </p>
                    </>
                )}

                {status === 'success' && (
                    <>
                        <div className="flex justify-center mb-6">
                            <div className="relative">
                                <svg className="h-16 w-16 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                        </div>
                        <h2 className="text-2xl md:text-3xl font-light text-gray-900 mb-4">
                            {t('auth.account_activated_title') || 'Акаунтът ви е активиран!'}
                        </h2>
                        <p className="text-gray-600 font-light mb-8">
                            {t('auth.account_activated_short') || 'Вашият акаунт е активиран успешно. Можете да разглеждате нашите продукти.'}
                        </p>
                        <div className="flex flex-col sm:flex-row gap-3 justify-center">
                            <Link
                                href="/products"
                                className="inline-block px-8 py-3 border-2 border-gray-900 bg-gray-900 text-white font-light hover:bg-gray-800 transition-colors text-center"
                            >
                                {t('auth.browse_products') || 'Разгледай продукти'}
                            </Link>
                            <Link
                                href="/"
                                className="inline-block px-8 py-3 border-2 border-gray-300 text-gray-900 font-light hover:border-gray-900 transition-colors text-center"
                            >
                                {t('auth.go_to_home') || 'Към началната страница'}
                            </Link>
                        </div>
                    </>
                )}

                {status === 'error' && (
                    <>
                        <div className="flex justify-center">
                            <svg className="h-16 w-16 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </div>
                        <h2 className="text-2xl md:text-3xl font-light text-gray-900 mb-4">
                            {t('auth.verify_email_error_title') || 'Verification Failed'}
                        </h2>
                        <p className="text-gray-600 font-light mb-6">
                            {message || t('auth.verify_email_error') || 'We could not verify your email address.'}
                        </p>
                        <div className="space-y-3">
                            <Link
                                href="/register"
                                className="inline-block px-6 py-3 border-2 border-gray-900 bg-gray-900 text-white font-light hover:bg-gray-800 transition-colors"
                            >
                                {t('auth.register_again') || 'Register Again'}
                            </Link>
                            <br />
                            <Link
                                href="/login"
                                className="inline-block px-6 py-3 border-2 border-gray-300 text-gray-900 font-light hover:border-gray-900 transition-colors"
                            >
                                {t('auth.back_to_login') || 'Back to Login'}
                            </Link>
                        </div>
                    </>
                )}

                {status === 'expired' && (
                    <>
                        <div className="flex justify-center">
                            <svg className="h-16 w-16 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <h2 className="text-2xl md:text-3xl font-light text-gray-900 mb-4">
                            {t('auth.verify_email_expired_title') || 'Link Expired'}
                        </h2>
                        <p className="text-gray-600 font-light mb-6">
                            {message || t('auth.verify_email_expired') || 'This verification link has expired. Please request a new one.'}
                        </p>
                        <div className="space-y-3">
                            <button
                                onClick={async () => {
                                    try {
                                        const token = localStorage.getItem('auth_token');
                                        if (token) {
                                            const res = await fetch('/api/auth/resend-verification-email', {
                                                method: 'POST',
                                                headers: {
                                                    'Authorization': `Bearer ${token}`,
                                                    'Content-Type': 'application/json',
                                                },
                                            });
                                            if (res.ok) {
                                                setMessage(t('auth.verify_email_resent') || 'Verification email sent!');
                                            }
                                        }
                                    } catch (err) {
                                        setMessage(t('auth.verify_email_resend_error') || 'Failed to resend email');
                                    }
                                }}
                                className="inline-block px-6 py-3 border-2 border-gray-900 bg-gray-900 text-white font-light hover:bg-gray-800 transition-colors"
                            >
                                {t('auth.resend_verification_email') || 'Resend Verification Email'}
                            </button>
                            <br />
                            <Link
                                href="/login"
                                className="inline-block px-6 py-3 border-2 border-gray-300 text-gray-900 font-light hover:border-gray-900 transition-colors"
                            >
                                {t('auth.back_to_login') || 'Back to Login'}
                            </Link>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

