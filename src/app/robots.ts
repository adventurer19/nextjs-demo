import { MetadataRoute } from 'next';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://maire-atelier.com';

export default function robots(): MetadataRoute.Robots {
    return {
        rules: [
            {
                userAgent: '*',
                allow: '/',
                disallow: [
                    '/api/',
                    '/admin/',
                    '/account/',
                    '/cart/',
                    '/checkout/',
                    '/login',
                    '/register',
                    '/forgot-password',
                    '/reset-password',
                    '/verify-email',
                    '/verify-email-message',
                    '/wishlist',
                ],
            },
        ],
        sitemap: `${BASE_URL}/sitemap.xml`,
    };
}

