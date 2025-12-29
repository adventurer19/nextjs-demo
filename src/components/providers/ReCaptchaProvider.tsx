// src/components/providers/ReCaptchaProvider.tsx
'use client';

import { GoogleReCaptchaProvider } from 'react-google-recaptcha-v3';

const RECAPTCHA_SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

interface ReCaptchaProviderProps {
    children: React.ReactNode;
}

export default function ReCaptchaProvider({ children }: ReCaptchaProviderProps) {
    // Wrap with reCAPTCHA provider if key is available
    if (RECAPTCHA_SITE_KEY) {
        return (
            <GoogleReCaptchaProvider
                reCaptchaKey={RECAPTCHA_SITE_KEY}
                scriptProps={{
                    async: true,
                    defer: true,
                    appendTo: "head",
                }}
                useRecaptchaNet={false}
                useEnterprise={false}
            >
                {children}
            </GoogleReCaptchaProvider>
        );
    }

    return <>{children}</>;
}







