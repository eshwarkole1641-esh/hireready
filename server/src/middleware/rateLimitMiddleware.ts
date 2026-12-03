import rateLimit from 'express-rate-limit';

/**
 * Creates a rate-limiter middleware for `/api/*` routes to prevent Gemini API abuse.
 * @param maxRequests Maximum requests allowed per 15-minute window per IP (default: 60).
 */
export function createApiRateLimiter(maxRequests = 60) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    max: maxRequests,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skip: (req) => req.path === '/health',
    handler: (_req, res) => {
      res.status(429).json({
        error: {
          code: 'RATE_LIMIT_EXCEEDED',
          message:
            'Too many AI requests from this IP. Please wait up to 15 minutes before trying again.',
        },
      });
    },
  });
}
