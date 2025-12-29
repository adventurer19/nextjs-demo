export default function OrganizationStructuredData() {
    const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://maire-atelier.com';

    const structuredData = {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: 'MAIRE ATELIER',
        url: BASE_URL,
        logo: `${BASE_URL}/icon.svg`,
        description: 'Модерен бранд за мода и стил – MAIRE Atelier. Онлайн магазин за уникални модни дрехи, рокли и аксесоари.',
        sameAs: [
            // Add social media links here when available
            // 'https://www.facebook.com/maireatelier',
            // 'https://www.instagram.com/maireatelier',
        ],
        contactPoint: {
            '@type': 'ContactPoint',
            contactType: 'Customer Service',
            url: `${BASE_URL}/contact`,
        },
    };

    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
    );
}

