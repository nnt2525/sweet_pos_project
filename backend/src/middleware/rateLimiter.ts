/**
 * Middleware: rateLimiter.ts
 * Rate Limiting — ป้องกัน brute force และ DDoS
 */

import rateLimit from 'express-rate-limit';

// General rate limit — 100 requests/15 min
export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, message: 'Too many requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Auth rate limit — เข้มข้นกว่าสำหรับ login/register
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Too many auth attempts, please try again after 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
});
