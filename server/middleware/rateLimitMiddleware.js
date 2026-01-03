/**
 * Rate Limiting Middleware for CipherBPA Public API
 * Uses in-memory store (can be replaced with Redis for production)
 */

// In-memory store for rate limiting
const rateLimitStore = new Map();

// Cleanup old entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, data] of rateLimitStore.entries()) {
    if (now - data.windowStart > data.windowMs * 2) {
      rateLimitStore.delete(key);
    }
  }
}, 5 * 60 * 1000);

/**
 * Create rate limiter middleware
 */
const createRateLimiter = (options = {}) => {
  const {
    windowMs = 60 * 1000, // 1 minute window
    max = 30, // 30 requests per window
    message = "Too many requests, please try again later",
    keyGenerator = (req) => req.ip || req.connection.remoteAddress || "unknown",
    skipSuccessfulRequests = false,
    skipFailedRequests = false,
  } = options;

  return (req, res, next) => {
    const key = `${keyGenerator(req)}:${options.name || "default"}`;
    const now = Date.now();

    let record = rateLimitStore.get(key);

    if (!record || now - record.windowStart > windowMs) {
      record = {
        count: 0,
        windowStart: now,
        windowMs,
      };
    }

    record.count++;
    rateLimitStore.set(key, record);

    const remaining = Math.max(0, max - record.count);
    const resetTime = new Date(record.windowStart + windowMs);

    // Set rate limit headers
    res.set({
      "X-RateLimit-Limit": max,
      "X-RateLimit-Remaining": remaining,
      "X-RateLimit-Reset": resetTime.toISOString(),
      "X-RateLimit-Window": `${windowMs / 1000}s`,
    });

    if (record.count > max) {
      res.set("Retry-After", Math.ceil((record.windowStart + windowMs - now) / 1000));
      return res.status(429).json({
        success: false,
        error: {
          code: "RATE_LIMIT_EXCEEDED",
          message,
          retryAfter: Math.ceil((record.windowStart + windowMs - now) / 1000),
          limit: max,
          window: `${windowMs / 1000}s`,
        },
      });
    }

    // Track successful/failed requests if needed
    if (skipSuccessfulRequests || skipFailedRequests) {
      const originalEnd = res.end;
      res.end = function (...args) {
        if (
          (skipSuccessfulRequests && res.statusCode < 400) ||
          (skipFailedRequests && res.statusCode >= 400)
        ) {
          record.count--;
          rateLimitStore.set(key, record);
        }
        originalEnd.apply(res, args);
      };
    }

    next();
  };
};

/**
 * Public API rate limiter - 30 requests per minute
 */
const publicApiLimiter = createRateLimiter({
  name: "public-api",
  windowMs: 60 * 1000,
  max: 30,
  message: "Public API rate limit exceeded. Maximum 30 requests per minute.",
});

/**
 * Public API daily limiter - 1000 requests per day
 */
const publicDailyLimiter = createRateLimiter({
  name: "public-daily",
  windowMs: 24 * 60 * 60 * 1000,
  max: 1000,
  message: "Daily API limit exceeded. Maximum 1000 requests per day.",
});

/**
 * Strict limiter for sensitive endpoints - 10 requests per minute
 */
const strictLimiter = createRateLimiter({
  name: "strict",
  windowMs: 60 * 1000,
  max: 10,
  message: "Rate limit exceeded for this endpoint.",
  skipSuccessfulRequests: false,
});

module.exports = {
  createRateLimiter,
  publicApiLimiter,
  publicDailyLimiter,
  strictLimiter,
};
