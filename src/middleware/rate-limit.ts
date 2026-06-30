// ─────────────────────────────────────────────────────────────────────────────
// FILE: src/middleware/rateLimiter.ts
//
// WHY THIS FILE EXISTS:
// Without rate limiting, an attacker can try millions of password
// combinations against /login automatically. This middleware blocks an IP
// after too many attempts within a time window.
//
// TWO DIFFERENT LIMITERS:
// generalLimiter — loose limit applied to the whole API, just to prevent abuse.
// authLimiter    — much stricter limit, only applied to login/register,
//                  because brute force specifically targets auth endpoints.
// ─────────────────────────────────────────────────────────────────────────────

import rateLimit from 'express-rate-limit';

export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per IP per window
  standardHeaders: true, // adds RateLimit-* headers so clients can see their limit
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests. Please try again later.',
  },
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // only 5 login/register attempts per IP per window
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many attempts. Please try again in 15 minutes.',
  },
});
