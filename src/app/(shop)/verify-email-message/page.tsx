"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";

export default function VerifyEmailMessagePage() {
    const { t, lang } = useLanguage();
    const router = useRouter();
    const [email, setEmail] = useState<string>('');
    const [isResending, setIsResending] = useState(false);
    const [resendMessage, setResendMessage] = useState<string>('');
    const [resendMessageType, setResendMessageType] = useState<'success' | 'error' | ''>('');
    const [cooldownSeconds, setCooldownSeconds] = useState<number>(0);
    const [isChecking, setIsChecking] = useState(true);

    // Check if user is already verified
    useEffect(() => {
        const checkVerificationStatus = async () => {
            const token = localStorage.getItem('auth_token');
            
            // If user has token, check if email is verified
            if (token) {
                try {
                    const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';
                    const res = await fetch(`${apiBaseUrl}/user`, {
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'Accept': 'application/json',
                        },
                        cache: 'no-store',
                    });

                    if (res.ok) {
                        const data = await res.json();
                        const user = data.user ?? data.data ?? null;
                        
                        // If user exists and email is verified, redirect to home
                        if (user && user.email_verified_at) {
                            router.push('/');
                            return;
                        }
                    }
                } catch (err) {
                    // If check fails, continue showing the page
                    console.error('Failed to check verification status:', err);
                }
            }
            
            setIsChecking(false);
        };

        checkVerificationStatus();
    }, [router]);

    // Get email from localStorage if available
    useEffect(() => {
        // Try to get email from pending_verification_email (set after registration)
        const pendingEmail = localStorage.getItem('pending_verification_email');
        if (pendingEmail) {
            setEmail(pendingEmail);
        } else {
            // Fallback to user_data (for backward compatibility)
            const userData = localStorage.getItem('user_data');
            if (userData) {
                try {
                    const user = JSON.parse(userData);
                    setEmail(user.email || '');
                } catch (e) {
                    // Ignore
                }
            }
        }
    }, []);

    // Countdown timer for cooldown
    useEffect(() => {
        if (cooldownSeconds > 0) {
            const timer = setTimeout(() => {
                setCooldownSeconds(cooldownSeconds - 1);
            }, 1000);
            return () => clearTimeout(timer);
        }
    }, [cooldownSeconds]);

    const handleResend = async () => {
        setIsResending(true);
        setResendMessage('');
        setResendMessageType('');

        try {
            const token = localStorage.getItem('auth_token');
            const headers: HeadersInit = {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
            };

            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            } else if (!email) {
                setResendMessage(t('auth.verify_email_email_required') || 'Email address is required');
                setResendMessageType('error');
                setIsResending(false);
                return;
            }

            const body: any = {};
            if (!token && email) {
                body.email = email;
            }

            // Use Next.js API route which handles both authenticated and public endpoints
            const res = await fetch('/api/auth/resend-verification-email', {
                method: 'POST',
                headers,
                body: Object.keys(body).length > 0 ? JSON.stringify(body) : undefined,
            });

            const data = await res.json();

            if (res.ok) {
                setResendMessage(t('auth.verify_email_resent') || 'Verification email sent! Please check your inbox.');
                setResendMessageType('success');
                // Set cooldown: 60 seconds (1 minute)
                setCooldownSeconds(data.retry_after || 60);
            } else {
                // Handle rate limiting
                if (res.status === 429) {
                    const retryAfter = data.retry_after || 60;
                    setCooldownSeconds(retryAfter);
                    setResendMessage(
                        data.message || 
                        t('auth.verify_email_rate_limit') || 
                        `Please wait ${retryAfter} seconds before requesting another email.`
                    );
                    setResendMessageType('error');
                } else {
                    setResendMessage(data.message || t('auth.verify_email_resend_error') || 'Failed to resend verification email');
                    setResendMessageType('error');
                }
            }
        } catch (err) {
            setResendMessage(t('auth.verify_email_resend_error') || 'An error occurred. Please try again.');
            setResendMessageType('error');
        } finally {
            setIsResending(false);
        }
    };

    // Show loading while checking verification status
    if (isChecking) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
                <div className="text-center">
                    <div className="flex justify-center mb-4">
                        <svg className="animate-spin h-8 w-8 text-gray-900" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                    </div>
                    <p className="text-gray-600 font-light">{t('auth.loading') || 'Loading...'}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8">
                {/* Header */}
                <div className="text-center">
                    <div className="flex justify-center mb-6">
                        <svg className="h-20 w-20 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                    </div>
                    <h2 className="text-3xl md:text-4xl font-light text-gray-900 mb-4 tracking-tight">
                        {t('auth.verify_email_check_title') || 'Check Your Email'}
                    </h2>
                    <p className="text-base md:text-lg text-gray-600 font-light">
                        {t('auth.verify_email_check_message') || 'We\'ve sent a verification link to your email address.'}
                    </p>
                </div>

                {/* Content */}
                <div className="bg-white border-2 border-gray-300 px-6 py-8 space-y-6">
                    <div className="text-center space-y-4">
                        <p className="text-gray-900 font-light">
                            {email ? (
                                <>
                                    {t('auth.verify_email_sent_to') || 'We sent a verification email to:'} <br />
                                    <span className="font-normal">{email}</span>
                                </>
                            ) : (
                                t('auth.verify_email_sent') || 'We sent a verification email to your email address.'
                            )}
                        </p>

                        <p className="text-sm text-gray-600 font-light">
                            {t('auth.verify_email_instructions') || 'Please click the link in the email to verify your account. The link will expire in 7 days.'}
                        </p>
                    </div>

                    {/* Resend Section */}
                    <div className="border-t border-gray-200 pt-6 space-y-4">
                        <p className="text-sm text-gray-600 font-light text-center">
                            {t('auth.verify_email_no_email') || 'Didn\'t receive the email?'}
                        </p>
                        
                        {resendMessage && (
                            <div className={`px-4 py-3 text-sm font-light ${
                                resendMessageType === 'success'
                                    ? 'bg-green-50 text-green-800 border border-green-200' 
                                    : 'bg-red-50 text-red-800 border border-red-200'
                            }`}>
                                {resendMessage}
                            </div>
                        )}

                        <button
                            onClick={handleResend}
                            disabled={isResending || cooldownSeconds > 0}
                            className="w-full px-6 py-3 border-2 border-gray-300 text-gray-900 font-light hover:border-gray-900 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isResending ? (
                                <span className="flex items-center justify-center gap-2">
                                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    {t('auth.verify_email_sending') || 'Sending...'}
                                </span>
                            ) : cooldownSeconds > 0 ? (
                                <span className="flex items-center justify-center gap-2">
                                    {t('auth.verify_email_wait') || 'Please wait'} {cooldownSeconds}s
                                </span>
                            ) : (
                                t('auth.resend_verification_email') || 'Resend Verification Email'
                            )}
                        </button>
                    </div>

                    {/* Back to Login */}
                    <div className="text-center pt-4 border-t border-gray-200">
                        <Link
                            href="/login"
                            className="text-sm text-gray-600 hover:text-gray-900 underline underline-offset-4 transition-colors font-light"
                        >
                            {t('auth.back_to_login') || 'Back to Login'}
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

