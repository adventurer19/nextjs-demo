'use client';

import { useState, useEffect, useCallback } from 'react';
import Toast, { ToastType } from './Toast';

interface ToastMessage {
    id: string;
    message: string;
    type: ToastType;
    position?: 'top-right' | 'center';
    duration?: number;
}

export default function ToastContainer() {
    const [toasts, setToasts] = useState<ToastMessage[]>([]);
    const [mounted, setMounted] = useState(false);

    const removeToast = useCallback((id: string) => {
        setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, []);

    useEffect(() => {
        setMounted(true);
        
        // Listen for toast events
        const handleToast = (e: Event) => {
            const customEvent = e as CustomEvent<{ message: string; type?: ToastType; position?: 'top-right' | 'center'; duration?: number }>;
            const id = Math.random().toString(36).substring(7);
            setToasts((prev) => [...prev, { 
                id, 
                message: customEvent.detail.message, 
                type: customEvent.detail.type || 'success',
                position: customEvent.detail.position || 'top-right',
                duration: customEvent.detail.duration
            }]);
        };

        window.addEventListener('show-toast', handleToast);
        return () => {
            window.removeEventListener('show-toast', handleToast);
        };
    }, []);

    if (!mounted) return null;

    // Separate toasts by position
    const topRightToasts = toasts.filter(t => !t.position || t.position === 'top-right');
    const centerToasts = toasts.filter(t => t.position === 'center');

    return (
        <>
            {/* Top-right toasts (default) */}
            {topRightToasts.length > 0 && (
                <div className="fixed top-20 md:top-4 right-2 md:right-4 left-2 md:left-auto z-50 space-y-2 pointer-events-none max-w-md md:max-w-none mx-auto md:mx-0">
                    {topRightToasts.map((toast, index) => (
                        <div key={toast.id} className="pointer-events-auto" style={{ marginTop: index > 0 ? '0.5rem' : 0 }}>
                            <Toast
                                message={toast.message}
                                type={toast.type}
                                onClose={() => removeToast(toast.id)}
                                position="top-right"
                                duration={toast.duration}
                            />
                        </div>
                    ))}
                </div>
            )}

            {/* Center toasts (for important messages like logout) */}
            {centerToasts.length > 0 && (
                <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none px-4">
                    {centerToasts.map((toast) => (
                        <div key={toast.id} className="pointer-events-auto">
                            <Toast
                                message={toast.message}
                                type={toast.type}
                                onClose={() => removeToast(toast.id)}
                                position="center"
                                duration={toast.duration}
                            />
                        </div>
                    ))}
                </div>
            )}
        </>
    );
}

// Global function to show toast
export function showToast(message: string, type: ToastType = 'success', position: 'top-right' | 'center' = 'top-right', duration?: number) {
    if (typeof window !== 'undefined') {
        window.dispatchEvent(
            new CustomEvent('show-toast', {
                detail: { message, type, position, duration },
            })
        );
    }
}

