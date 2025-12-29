// src/app/layout.tsx
import type { Metadata } from "next";
import "./globals.css";
import { QueryProvider } from "@/providers/QueryProvider";
import { LanguageProvider } from "@/context/LanguageContext";
import CookieBanner from "@/components/ui/CookieBanner";
import ToastContainer from "@/components/ui/ToastContainer";
import LanguageCacheInvalidator from "@/components/LanguageCacheInvalidator";
import OrganizationStructuredData from "@/components/seo/OrganizationStructuredData";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://maire-atelier.com';

export const metadata: Metadata = {
    title: {
        default: "MAIRE ATELIER – Modern Fashion",
        template: "%s | MAIRE ATELIER",
    },
    description: "Модерен бранд за мода и стил – MAIRE Atelier. Открийте нашата колекция от уникални модни дрехи, рокли и аксесоари.",
    keywords: ["мода", "дрехи", "рокли", "аксесоари", "fashion", "онлайн магазин", "maire atelier", "модна колекция"],
    metadataBase: new URL(BASE_URL),
    alternates: {
        canonical: BASE_URL,
    },
    icons: {
        icon: '/icon.svg',
        shortcut: '/icon.svg',
        apple: '/icon.svg',
    },
    openGraph: {
        title: "MAIRE ATELIER – Modern Fashion",
        description: "Модерен бранд за мода и стил – MAIRE Atelier. Открийте нашата колекция от уникални модни дрехи, рокли и аксесоари.",
        url: BASE_URL,
        siteName: "MAIRE ATELIER",
        locale: "bg_BG",
        type: "website",
        images: [
            {
                url: `${BASE_URL}/icon.svg`,
                width: 1200,
                height: 630,
                alt: "MAIRE ATELIER",
            },
        ],
    },
    twitter: {
        card: "summary_large_image",
        title: "MAIRE ATELIER – Modern Fashion",
        description: "Модерен бранд за мода и стил – MAIRE Atelier",
        images: [`${BASE_URL}/icon.svg`],
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1,
        },
    },
    verification: {
        // Add Google Search Console verification code here when available
        // google: 'your-verification-code',
    },
};

export default function RootLayout({
                                       children,
                                   }: {
    children: React.ReactNode;
}) {
    return (
        <html lang="bg" className="scroll-smooth">
        <body className="bg-white text-gray-900 antialiased">
        <OrganizationStructuredData />
        <LanguageProvider>
            <QueryProvider>
                <LanguageCacheInvalidator />
                {children}
                <CookieBanner />
                <ToastContainer />
            </QueryProvider>
        </LanguageProvider>
        </body>
        </html>
    );
}
