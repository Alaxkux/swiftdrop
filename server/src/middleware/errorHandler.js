// File: server/src/middleware/errorHandler.js
// The one place where ALL errors end up, so responses always look the same.

import AppError from "../utils/AppError.js";

// Runs when no route matched the request
export function notFound(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl.split("?")[0]}`
  });
}

// Express recognises this as the error handler because it has 4 parameters
export function errorHandler(err, req, res, next) {
  // Errors we threw on purpose
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ success: false, message: err.message });
  }

  // The request body was broken JSON
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ success: false, message: "Request body is not valid JSON" });
  }

  // The request body was bigger than our limit
  if (err.type === "entity.too.large") {
    return res.status(413).json({ success: false, message: "Request body is too large" });
  }

  // Database "this value must be unique" error (e.g. two people signing up at the same instant)
  if (err.code === "P2002") {
    return res.status(409).json({ success: false, message: "A record with these details already exists" });
  }

  // Anything else is OUR bug: log it for us (never the request body), send a safe message to the user
  console.error("Unexpected error:", err);
  res.status(500).json({ success: false, message: "Something went wrong on our side" });
}