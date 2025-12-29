import { NextRequest, NextResponse } from 'next/server';
import { getApiBaseUrl, getInternalApiBaseUrl } from '@/lib/api/config';
import { safeJsonResponse } from '@/lib/api/response-handler';

export async function POST(req: NextRequest) {
    const body = await req.json();

    // Use internal URL for server-side requests (avoids nginx loop)
    const apiUrl = typeof window === 'undefined' 
        ? getInternalApiBaseUrl() 
        : getApiBaseUrl();

    const res = await fetch(`${apiUrl}/forgot-password`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Accept-Language': req.headers.get('accept-language') || 'bg',
        },
        body: JSON.stringify(body),
    });

    const data = await safeJsonResponse(res);
    
    if (!res.ok) {
        return NextResponse.json(data, { status: res.status });
    }

    return NextResponse.json(data, { status: 200 });
}

