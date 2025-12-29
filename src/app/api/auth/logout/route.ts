import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { getApiBaseUrl, getInternalApiBaseUrl } from '@/lib/api/config';

export async function POST() {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value;

    // Use internal URL for server-side requests (avoids nginx loop)
    const apiUrl = getInternalApiBaseUrl();

    if (token) {
        await fetch(`${apiUrl}/logout`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${token}` },
        });
    }

    const res = NextResponse.json({ ok: true });
    res.cookies.set('auth_token', '', { httpOnly: true, maxAge: 0, path: '/' });

    return res;
}
