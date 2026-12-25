// File: server/src/middleware/rateLimiter.js
// Limits how often one IP address (or one person) can hit sensitive routes.
// Note: counts live in memory, so they reset whenever the server restarts.

import rateLimit from "express-rate-limit";

// Login: at most 10 FAILED attempts per 15 minutes per IP.
// skipSuccessfulRequests means correct logins don't count against you.
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-7", // sends RateLimit headers so clients know what's left
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Please try again in 15 minutes."
  }
});

// Signup: at most 20 accounts per hour per IP (stops bots mass-creating accounts)
export const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many accounts created from this network. Please try again later."
  }
});

// Public tracking has no login, so we limit it: 100 lookups per 15 minutes per IP.
// This makes guessing tracking numbers pointless.
export const trackingLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many tracking requests. Please try again in a few minutes."
  }
});

// Location updates: at most 30 per minute PER RIDER (the app sends about 6 a minute).
// We count per logged-in rider, not per IP, because riders on one mobile network share an address.
// This runs after requireAuth, so req.user is always there.
export const locationLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 30,
  keyGenerator: (req) => req.user.id,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many location updates. Please slow down."
  }
});