import { NextRequest, NextResponse } from 'next/server';
import { getApiBaseUrl, getInternalApiBaseUrl } from '@/lib/api/config';
import { safeJsonResponse } from '@/lib/api/response-handler';
import { getCookieFromServer } from '@/lib/cookies';

export async function POST(req: NextRequest) {
    try {
        let body: any;
        try {
            body = await req.json();
        } catch (parseError: any) {
            console.error('Register API: Failed to parse request body:', parseError);
            return NextResponse.json({
                error: {
                    code: 'INVALID_REQUEST',
                    message: 'Invalid request body. Please try again.',
                }
            }, { status: 400 });
        }

        // Try to get cart token from headers first, then from cookies as fallback
        let guestToken = req.headers.get('x-cart-token') || '';
        if (!guestToken) {
            guestToken = (await getCookieFromServer('cart_token')) || '';
        }

        // For server-side requests, use direct backend connection via Docker network
        // This avoids nginx routing issues and SSL certificate problems
        const apiUrl = typeof window === 'undefined' 
            ? getInternalApiBaseUrl() 
            : getApiBaseUrl();

        let res: Response;
        try {
            const fetchUrl = `${apiUrl}/register`;
            
            console.log('Register API: Making request to:', fetchUrl);
            console.log('Register API: Request body keys:', Object.keys(body));

            res = await fetch(fetchUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-Cart-Token': guestToken,
                    // forward locale if provided by client
                    'Accept-Language': req.headers.get('accept-language') || 'bg',
                    // Add Host header for nginx routing
                    'Host': req.headers.get('host') || 'maire-atelier.com',
                },
                body: JSON.stringify(body),
            });
            
            console.log('Register API: Response status:', res.status);
            
        } catch (fetchError: any) {
            // Handle network errors
            console.error('Register API Fetch Error:', fetchError);
            console.error('Register API Fetch Error Stack:', fetchError.stack);
            return NextResponse.json({
                error: {
                    code: 'NETWORK_ERROR',
                    message: 'Failed to connect to the server. Please check your internet connection and try again.',
                    details: process.env.NODE_ENV === 'development' ? fetchError.message : undefined,
                }
            }, { status: 500 });
        }

        let data: any;
        try {
            data = await safeJsonResponse(res);
        } catch (parseError: any) {
            console.error('Register API: Failed to parse response:', parseError);
            console.error('Register API: Parse error stack:', parseError.stack);
            return NextResponse.json({
                error: {
                    code: 'INVALID_RESPONSE',
                    message: 'Invalid response from server. Please try again.',
                    details: process.env.NODE_ENV === 'development' ? parseError.message : undefined,
                }
            }, { status: 500 });
        }

        if (!res.ok) {
            // Return error response with proper structure
            return NextResponse.json(data, { status: res.status });
        }

        // After registration, user needs to verify email before logging in
        // Backend returns: { data: { message: string, user: { id, email } } }
        // No token is returned - user must verify email first
        const responseData = data.data || data;
        const user = responseData?.user;
        const message = responseData?.message;

        // Return success response without token
        // Frontend will redirect to verification message page
        return NextResponse.json({
            data: {
                message: message || 'Registration successful. Please check your email to verify your account.',
                user: user,
            }
        }, { status: res.status });
    } catch (error: any) {
        // Handle any errors during the request
        console.error('Register API Route Error:', error);
        console.error('Error stack:', error.stack);
        return NextResponse.json({
            error: {
                code: 'REGISTRATION_ERROR',
                message: error.message || 'An error occurred during registration. Please try again.',
            }
        }, { status: 500 });
    }
}

