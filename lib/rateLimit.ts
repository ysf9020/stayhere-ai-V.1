import type { NextApiRequest, NextApiResponse, NextApiHandler } from 'next';

interface RateLimitRecord {
    count: number;
    resetTime: number;
}

const ipRequests = new Map<string, RateLimitRecord>();

// Clean up old entries every 5 minutes
setInterval(() => {
    const now = Date.now();
    for (const [key, record] of ipRequests.entries()) {
        if (now > record.resetTime) {
            ipRequests.delete(key);
        }
    }
}, 5 * 60 * 1000);

/**
 * Rate limiting middleware wrapper
 * @param handler - The API route handler
 * @param limit - Maximum requests allowed in the window (default: 10)
 * @param windowMs - Time window in milliseconds (default: 60000 = 1 minute)
 */
export function withRateLimit(
    handler: NextApiHandler,
    limit: number = 10,
    windowMs: number = 60000
): NextApiHandler {
    return async (req: NextApiRequest, res: NextApiResponse) => {
        const forwarded = req.headers['x-forwarded-for'];
        const ip = typeof forwarded === 'string'
            ? forwarded.split(',')[0].trim()
            : req.socket.remoteAddress || 'unknown';

        const now = Date.now();
        const record = ipRequests.get(ip);

        if (!record || now > record.resetTime) {
            ipRequests.set(ip, { count: 1, resetTime: now + windowMs });
            return handler(req, res);
        }

        if (record.count >= limit) {
            const retryAfter = Math.ceil((record.resetTime - now) / 1000);
            res.setHeader('Retry-After', retryAfter.toString());
            res.setHeader('X-RateLimit-Limit', limit.toString());
            res.setHeader('X-RateLimit-Remaining', '0');
            res.setHeader('X-RateLimit-Reset', record.resetTime.toString());
            return res.status(429).json({
                error: 'Too many requests. Please try again later.',
                retryAfter
            });
        }

        record.count++;
        res.setHeader('X-RateLimit-Limit', limit.toString());
        res.setHeader('X-RateLimit-Remaining', (limit - record.count).toString());
        res.setHeader('X-RateLimit-Reset', record.resetTime.toString());

        return handler(req, res);
    };
}
