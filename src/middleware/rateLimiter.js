// ============================================
//  Rate Limiter Middleware
// ============================================

import rateLimit from 'express-rate-limit';

/**
 * General API rate limiter — 100 requests per
 * 15-minute window per IP.
 */
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,   // 15 minutes
  max: 100,
  standardHeaders: true,       // `RateLimit-*` headers
  legacyHeaders: false,        // disable `X-RateLimit-*`
  message: {
    success: false,
    error: { message: 'Too many requests — please try again later.' },
  },
});

/**
 * Stricter limiter for the AI chat endpoint
 * (Groq tokens are expensive; 20 reqs / 15 min).
 */
export const chatLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: { message: 'Chat rate limit exceeded — please wait before sending more messages.' },
  },
});
