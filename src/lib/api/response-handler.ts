/**
 * Helper function to safely parse JSON responses from API
 * Handles cases where backend returns HTML error pages instead of JSON
 */
export async function safeJsonResponse(res: Response): Promise<any> {
    // Clone response to avoid consuming the body stream
    const clonedRes = res.clone();
    const contentType = res.headers.get('content-type');
    
    // If response is JSON, parse it directly
    if (contentType && contentType.includes('application/json')) {
        try {
            return await res.json();
        } catch (e) {
            // If JSON parsing fails, try text
            const text = await clonedRes.text();
            try {
                return JSON.parse(text);
            } catch (parseError) {
                return {
                    error: 'Invalid JSON response',
                    message: 'Failed to parse JSON response',
                    status: res.status,
                    raw: text.substring(0, 200)
                };
            }
        }
    }
    
    // If not JSON, try to parse as text first
    const text = await res.text();
    
    try {
        // Try to parse as JSON
        return JSON.parse(text);
    } catch (e) {
        // If parsing fails, return error object
        return {
            error: 'Invalid response from server',
            message: res.status === 405 
                ? 'Method not allowed' 
                : res.status === 404
                ? 'Not found'
                : res.status >= 500
                ? 'Server error'
                : 'Request failed',
            status: res.status,
            raw: text.substring(0, 200) // Include first 200 chars for debugging
        };
    }
}

