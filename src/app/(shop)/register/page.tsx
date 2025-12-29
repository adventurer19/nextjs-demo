"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getOrCreateCartToken } from "@/lib/cartToken";
import { useLanguage } from "@/context/LanguageContext";
import { GoogleReCaptchaProvider, useGoogleReCaptcha } from "react-google-recaptcha-v3";

const RECAPTCHA_SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

function RegisterForm() {
    const { t, lang } = useLanguage();
    const router = useRouter();
    const { executeRecaptcha } = useGoogleReCaptcha();
    
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        passwordConfirmation: "",
    });
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [validationErrors, setValidationErrors] = useState<Record<string, string[]>>({});

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setValidationErrors({});
        setIsLoading(true);

        // Client-side validation
        if (formData.password !== formData.passwordConfirmation) {
            setError(t('auth.password_mismatch'));
            setIsLoading(false);
            return;
        }

        if (formData.password.length < 8) {
            setError(t('auth.password_min'));
            setIsLoading(false);
            return;
        }

        // Get reCAPTCHA token
        let recaptchaToken = '';
        try {
            if (!executeRecaptcha) {
                throw new Error('reCAPTCHA not initialized');
            }
            recaptchaToken = await executeRecaptcha('register');
        } catch (err) {
            setError(t('auth.recaptcha_error') || 'reCAPTCHA verification failed. Please try again.');
            setIsLoading(false);
            return;
        }

        try {
            const res = await fetch("/api/auth/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-Cart-Token": getOrCreateCartToken(),
                },
                body: JSON.stringify({ 
                    name: formData.name,
                    email: formData.email,
                    password: formData.password,
                    password_confirmation: formData.passwordConfirmation,
                    recaptcha_token: recaptchaToken
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                if (data.error) {
                    setError(data.error.message || t('auth.registration_error'));
                    if (data.error.details && typeof data.error.details === 'object') {
                        setValidationErrors(data.error.details);
                    }
                } else if (data.errors) {
                    setValidationErrors(data.errors);
                    setError(data.message || t('auth.check_data'));
                } else {
                    setError(data.message || data.error?.message || t('auth.registration_error'));
                }
                setIsLoading(false);
                return;
            }

            // Store email for verification page
            const userEmail = data?.data?.user?.email || data?.user?.email;
            if (userEmail) {
                localStorage.setItem('pending_verification_email', userEmail);
            }

            router.push("/verify-email-message");
        } catch (err) {
            setError(t('auth.registration_error'));
            setIsLoading(false);
        }
    };

    const getInputClassName = (fieldName: string) => {
        const hasError = validationErrors[fieldName];
        return `block w-full px-4 py-3 border-2 bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:border-gray-900 transition-colors duration-300 font-light ${
            hasError ? 'border-red-300 focus:border-red-500' : 'border-gray-300'
        }`;
    };

    const renderSubtitle = () => {
        const subtitle = t('auth.register_subtitle');
        const words = subtitle.split(' ');
        const linkText = lang === 'bg' ? words.slice(2).join(' ') : words.slice(3).join(' ');
        const prefix = lang === 'bg' ? words.slice(0, 2).join(' ') : words.slice(0, 3).join(' ');
        
        return (
            <>
                {prefix}{' '}
                <Link href="/login" className="font-normal text-gray-900 hover:text-gray-700 underline underline-offset-4 transition-colors">
                    {linkText}
                </Link>
            </>
        );
    };

    return (
        <div className="min-h-screen bg-white flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8">
                <div className="text-center">
                    <h2 className="text-3xl md:text-4xl lg:text-5xl font-light text-gray-900 mb-4 tracking-tight">
                        {t('auth.register_title')}
                    </h2>
                    <p className="text-base md:text-lg text-gray-600 font-light">
                        {renderSubtitle()}
                    </p>
                </div>

                <form className="mt-10 space-y-6" onSubmit={handleSubmit} autoComplete="off">
                    {error && (
                        <div className="bg-white border-2 border-gray-300 px-4 py-3 text-gray-900 text-sm font-light">
                            {error}
                        </div>
                    )}

                    <div className="space-y-6">
                        <div>
                            <label htmlFor="name" className="block text-sm font-light text-gray-900 mb-2">
                                {t('auth.name')}
                            </label>
                            <input
                                id="name"
                                name="name"
                                type="text"
                                autoComplete="name"
                                required
                                value={formData.name}
                                onChange={handleChange}
                                className={getInputClassName('name')}
                                placeholder={t('auth.name_placeholder')}
                            />
                            {validationErrors.name && (
                                <p className="mt-2 text-sm text-red-600 font-light">{validationErrors.name[0]}</p>
                            )}
                        </div>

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
                                value={formData.email}
                                onChange={handleChange}
                                className={getInputClassName('email')}
                                placeholder={t('auth.email_placeholder')}
                            />
                            {validationErrors.email && (
                                <p className="mt-2 text-sm text-red-600 font-light">{validationErrors.email[0]}</p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-sm font-light text-gray-900 mb-2">
                                {t('auth.password')}
                            </label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                autoComplete="new-password"
                                required
                                value={formData.password}
                                onChange={handleChange}
                                minLength={8}
                                className={getInputClassName('password')}
                                placeholder={t('auth.password_min_placeholder')}
                            />
                            {validationErrors.password && (
                                <p className="mt-2 text-sm text-red-600 font-light">{validationErrors.password[0]}</p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="password_confirmation" className="block text-sm font-light text-gray-900 mb-2">
                                {t('auth.password_confirm')}
                            </label>
                            <input
                                id="password_confirmation"
                                name="passwordConfirmation"
                                type="password"
                                autoComplete="new-password"
                                data-form-type="other"
                                required
                                value={formData.passwordConfirmation}
                                onChange={handleChange}
                                className={getInputClassName('password_confirmation')}
                                placeholder={t('auth.password_confirm_placeholder')}
                            />
                            {validationErrors.password_confirmation && (
                                <p className="mt-2 text-sm text-red-600 font-light">{validationErrors.password_confirmation[0]}</p>
                            )}
                        </div>
                    </div>

                    <div className="text-center text-sm text-gray-600 font-light">
                        {lang === 'bg' ? (
                            <>
                                При регистрация приемате нашите{' '}
                                <Link href="/terms" className="text-gray-900 hover:text-gray-700 underline underline-offset-4 transition-colors">
                                    {t('auth.terms')}
                                </Link>
                                {' '}и{' '}
                                <Link href="/privacy" className="text-gray-900 hover:text-gray-700 underline underline-offset-4 transition-colors">
                                    {t('auth.privacy')}
                                </Link>
                            </>
                        ) : (
                            <>
                                By registering you accept our{' '}
                                <Link href="/terms" className="text-gray-900 hover:text-gray-700 underline underline-offset-4 transition-colors">
                                    {t('auth.terms')}
                                </Link>
                                {' '}and{' '}
                                <Link href="/privacy" className="text-gray-900 hover:text-gray-700 underline underline-offset-4 transition-colors">
                                    {t('auth.privacy')}
                                </Link>
                            </>
                        )}
                    </div>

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
                                {t('auth.register_loading')}
                            </span>
                        ) : (
                            t('auth.register_button')
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default function RegisterPage() {
    if (!RECAPTCHA_SITE_KEY) {
        console.warn('reCAPTCHA site key is not configured');
    }

    return (
        <GoogleReCaptchaProvider
            reCaptchaKey={RECAPTCHA_SITE_KEY!}
            scriptProps={{
                async: true,
                defer: true,
                appendTo: "head",
            }}
            useRecaptchaNet={false}
            useEnterprise={false}
        >
            <RegisterForm />
        </GoogleReCaptchaProvider>
    );
}

