import { Product } from '@/types';

interface ProductStructuredDataProps {
    product: Product;
    lang?: string;
}

export default function ProductStructuredData({ product, lang = 'bg' }: ProductStructuredDataProps) {
    const getLocalized = (val: any) => {
        if (typeof val === 'string') return val;
        return val?.[lang] || val?.bg || val?.en || '';
    };

    const productName = getLocalized(product.name);
    const description = getLocalized(product.description) || getLocalized(product.short_description) || '';
    const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://maire-atelier.com';
    const productUrl = `${BASE_URL}/products/${product.slug}`;
    const imageUrl = product.primary_image || product.images?.[0] || '';
    const fullImageUrl = imageUrl.startsWith('http') ? imageUrl : `${BASE_URL}${imageUrl}`;

    // Get category name
    const categoryName = product.categories?.[0] 
        ? getLocalized(product.categories[0].name)
        : '';

    const structuredData = {
        '@context': 'https://schema.org/',
        '@type': 'Product',
        name: productName,
        description: description.substring(0, 500), // Limit description length
        image: product.images?.map(img => 
            img.startsWith('http') ? img : `${BASE_URL}${img}`
        ) || [fullImageUrl],
        sku: product.sku,
        mpn: product.sku,
        brand: {
            '@type': 'Brand',
            name: 'MAIRE ATELIER',
        },
        offers: {
            '@type': 'Offer',
            url: productUrl,
            priceCurrency: 'BGN',
            price: product.final_price.toString(),
            priceValidUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 1 year from now
            availability: product.is_in_stock 
                ? 'https://schema.org/InStock' 
                : 'https://schema.org/OutOfStock',
            itemCondition: 'https://schema.org/NewCondition',
            seller: {
                '@type': 'Organization',
                name: 'MAIRE ATELIER',
            },
        },
        ...(categoryName && {
            category: categoryName,
        }),
    };

    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
    );
}

