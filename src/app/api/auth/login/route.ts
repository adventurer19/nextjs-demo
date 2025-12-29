import { NextRequest, NextResponse } from 'next/server';
import { getApiBaseUrl, getInternalApiBaseUrl } from '@/lib/api/config';
import { safeJsonResponse } from '@/lib/api/response-handler';
import { getCookieFromServer } from '@/lib/cookies';

export async function POST(req: NextRequest) {
    const body = await req.json();
    // Try to get cart token from headers first, then from cookies as fallback
    let guestToken = req.headers.get('x-cart-token') || '';
    if (!guestToken) {
        guestToken = (await getCookieFromServer('cart_token')) || '';
    }

    // Use internal URL for server-side requests (avoids nginx loop)
    const apiUrl = typeof window === 'undefined' 
        ? getInternalApiBaseUrl() 
        : getApiBaseUrl();

    const res = await fetch(`${apiUrl}/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-Cart-Token': guestToken,
            // forward locale if provided by client
            'Accept-Language': req.headers.get('accept-language') || 'bg',
        },
        body: JSON.stringify(body),
    });

    const responseData = await safeJsonResponse(res);
    if (!res.ok) {
        return NextResponse.json(responseData, { status: res.status });
    }

    // Handle both { data: { token, user } } and { token, user } formats
    const data = responseData.data || responseData;

    const token = data.token as string;

    const response = NextResponse.json({ user: data.user, token }, { status: 200 });
    response.cookies.set('auth_token', token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: 60 * 60 * 24 * 7, // 7 дни
    });

    return response;
}
