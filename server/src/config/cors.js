// File: server/src/config/cors.js
// Which websites may call our API from a browser.

// "https://a.com, https://b.com" -> ["https://a.com", "https://b.com"]
export function parseOrigins(value) {
  return (value ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

export function buildCorsOptions(allowedOrigins) {
  return {
    origin(origin, callback) {
      // No Origin header = not a browser (Postman, curl, our own server). CORS only protects browsers.
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);

      // Anyone else: no permission headers, so the browser blocks the page from reading the answer
      callback(null, false);
    },
    methods: ["GET", "POST", "PATCH", "DELETE"],
    maxAge: 600 // browsers may remember the answer for 10 minutes
  };
}