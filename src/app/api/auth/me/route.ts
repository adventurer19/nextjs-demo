import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getApiBaseUrl, getInternalApiBaseUrl } from '@/lib/api/config';
import { safeJsonResponse } from '@/lib/api/response-handler';

export async function GET() {
    const token = (await cookies()).get("auth_token")?.value;
    if (!token) return NextResponse.json({ user: null }, { status: 200 });

    // Use internal URL for server-side requests (avoids nginx loop)
    const apiUrl = getInternalApiBaseUrl();

    const res = await fetch(`${apiUrl}/user`, {
        headers: { Authorization: `Bearer ${token}` },
    });

    const data = await safeJsonResponse(res);
    return NextResponse.json({ user: data.user ?? data.data ?? null });
}
