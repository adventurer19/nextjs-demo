"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { showToast } from "@/components/ui/ToastContainer";
import { useLanguage } from "@/context/LanguageContext";

export default function LogoutButton() {
    const router = useRouter();
    const { t } = useLanguage();
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    const handleLogout = async () => {
        setIsLoggingOut(true);
        
        try {
            await fetch("/api/auth/logout", { method: "POST" });
            
            // Remove token used by axios Authorization header
            try { 
                localStorage.removeItem('auth_token');
                localStorage.removeItem('user_data');
            } catch {}
            
            // Dispatch event to update other components
            window.dispatchEvent(new Event('auth-state-change'));
            
            // Show success toast in center of screen for better visibility
            showToast(t('auth.logout_success') || 'Успешно излязохте от акаунта си', 'success', 'center');
            
            // Small delay for smooth transition
            await new Promise(resolve => setTimeout(resolve, 300));
            
            router.push("/");
            router.refresh();
        } catch (error) {
            console.error('Logout error:', error);
            showToast(t('auth.logout_error') || 'Възникна грешка при излизане. Моля, опитайте отново.', 'error');
        } finally {
            setIsLoggingOut(false);
        }
    };

    return (
        <button
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="text-sm px-3 py-2 rounded hover:bg-gray-100 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
            {isLoggingOut ? (
                <>
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    {t('auth.logging_out') || 'Излизане...'}
                </>
            ) : (
                t('auth.logout') || 'Logout'
            )}
        </button>
    );
}
