import { NextRequest, NextResponse } from 'next/server';
import { getApiBaseUrl, getInternalApiBaseUrl } from '@/lib/api/config';
import { safeJsonResponse } from '@/lib/api/response-handler';

export async function POST(req: NextRequest) {
    const body = await req.json().catch(() => ({}));
    
    const apiUrl = typeof window === 'undefined' 
        ? getInternalApiBaseUrl() 
        : getApiBaseUrl();

    // Public endpoint - no authentication required
    const endpoint = `${apiUrl}/resend-verification-email`;
    const headers: HeadersInit = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Accept-Language': req.headers.get('accept-language') || 'bg',
    };

    const res = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: Object.keys(body).length > 0 ? JSON.stringify(body) : undefined,
    });

    const data = await safeJsonResponse(res);
    
    if (!res.ok) {
        return NextResponse.json(data, { status: res.status });
    }

    return NextResponse.json(data, { status: 200 });
}

