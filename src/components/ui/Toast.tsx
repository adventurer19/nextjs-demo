'use client';

import { useEffect, useState } from 'react';

export type ToastType = 'success' | 'error' | 'info';

interface ToastProps {
    message: string;
    type?: ToastType;
    duration?: number;
    onClose?: () => void;
    position?: 'top-right' | 'center';
}

export default function Toast({ message, type = 'success', duration = 4000, onClose, position = 'top-right' }: ToastProps) {
    const [isVisible, setIsVisible] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => {
            setIsVisible(false);
            setTimeout(() => {
                onClose?.();
            }, 300); // Wait for fade out animation
        }, duration);

        return () => clearTimeout(timer);
    }, [duration, onClose]);

    if (!isVisible) return null;

    const bgColor = {
        success: 'bg-white border-gray-900',
        error: 'bg-white border-red-500',
        info: 'bg-white border-gray-900',
    }[type];

    const textColor = {
        success: 'text-gray-900',
        error: 'text-red-600',
        info: 'text-gray-900',
    }[type];

    const positionClasses = position === 'center' 
        ? 'px-8 py-6 text-base max-w-lg' 
        : 'px-4 md:px-6 py-3 md:py-4 text-sm max-w-full md:max-w-md';

    const animationClasses = position === 'center'
        ? 'animate-in fade-in zoom-in-95 duration-300'
        : 'animate-in fade-in slide-in-from-top-2 duration-300';

    return (
        <div
            className={`
                ${position === 'center' ? '' : 'fixed top-4 right-4'}
                z-50
                ${positionClasses}
                border-2 ${bgColor}
                ${textColor}
                font-light
                shadow-lg
                ${animationClasses}
            `}
            role="alert"
        >
            <div className="flex items-center gap-3">
                {type === 'success' && (
                    <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                )}
                {type === 'error' && (
                    <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                )}
                <p className="flex-1">{message}</p>
                <button
                    onClick={() => {
                        setIsVisible(false);
                        setTimeout(() => onClose?.(), 300);
                    }}
                    className="ml-2 text-gray-400 hover:text-gray-600 transition-colors"
                    aria-label="Close"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
        </div>
    );
}

