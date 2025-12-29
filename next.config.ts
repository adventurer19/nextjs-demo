// next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    output: 'standalone', // Enable standalone output for Docker
    transpilePackages: ['react-google-recaptcha-v3'], // Transpile reCAPTCHA package
    eslint: {
        // Disable ESLint during builds for production deployment
        ignoreDuringBuilds: true,
    },
    typescript: {
        // Disable TypeScript errors during builds (optional, but helpful for deployment)
        ignoreBuildErrors: false,
    },
    // WebSocket configuration for HMR (Hot Module Replacement) in development
    webpack: (config, { dev, isServer }) => {
        if (dev && !isServer) {
            // Configure WebSocket for HMR
            config.watchOptions = {
                poll: 1000,
                aggregateTimeout: 300,
            };
        }
        return config;
    },
    // Development server configuration
    ...(process.env.NODE_ENV === 'development' && {
        // Allow WebSocket connections for HMR
        async headers() {
            return [
                {
                    source: '/_next/webpack-hmr',
                    headers: [
                        {
                            key: 'Connection',
                            value: 'Upgrade',
                        },
                        {
                            key: 'Upgrade',
                            value: 'websocket',
                        },
                    ],
                },
            ];
        },
    }),
    images: {
        // Optimized device sizes for responsive images
        deviceSizes: [375, 640, 750, 828, 1080, 1200, 1920],
        // Image sizes for different display contexts
        imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
        // Image quality levels (required for Next.js 16+)
        qualities: [75, 85, 100],
        // Enable modern image formats (WebP, AVIF) for better compression
        formats: ['image/webp', 'image/avif'],
        // Cache optimized images for 1 year
        minimumCacheTTL: 60 * 60 * 24 * 365, // 1 year
        remotePatterns: [
            // Local development domains
            {
                protocol: 'http',
                hostname: 'maire.atelier.test',
                pathname: '/**',
            },
            {
                protocol: 'http',
                hostname: 'laravel.test',
                pathname: '/**',
            },
            {
                protocol: 'http',
                hostname: 'localhost',
                pathname: '/**',
            },
            // External image sources
            {
                protocol: 'https',
                hostname: 'images.unsplash.com',
                pathname: '/**',
            },
            // Production domains
            {
                protocol: 'https',
                hostname: 'maire-atelier.com',
                pathname: '/**',
            },
            {
                protocol: 'https',
                hostname: 'www.maire-atelier.com',
                pathname: '/**',
            },
            // CloudFront CDN (for optimized image delivery)
            {
                protocol: 'https',
                hostname: '*.cloudfront.net',
                pathname: '/**',
            },
            // S3 direct access (fallback)
            {
                protocol: 'https',
                hostname: 'maire-atelier-media-files.s3.eu-central-1.amazonaws.com',
                pathname: '/**',
            },
            // Support for other S3 regions/domains
            {
                protocol: 'https',
                hostname: '*.s3.*.amazonaws.com',
                pathname: '/**',
            },
        ],
    },
};

export default nextConfig;