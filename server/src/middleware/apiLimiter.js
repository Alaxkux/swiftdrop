// File: server/src/middleware/apiLimiter.js
// A ceiling on how many requests one visitor can make to the whole API.
// 1000 per 15 minutes is generous for a normal person. Tune it once you know real traffic.

import rateLimit from "express-rate-limit";

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 1000,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  skip: (req) => req.method === "OPTIONS", // browser "may I?" checks don't count
  message: {
    success: false,
    message: "Too many requests. Please slow down and try again shortly."
  }
});