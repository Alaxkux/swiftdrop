// File: client/src/lib/api.js
// The ONE place that talks to the SwiftDrop server.
// Every page uses api(...) instead of calling fetch directly.

// Where the server lives (set in client/.env as VITE_API_URL)
const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5000/api/v1";

const TOKEN_KEY = "swiftdrop_token";

// Saving the login token in the browser. Every call is wrapped in try/catch because
// storage can be blocked (for example in some private-browsing modes).
export const tokenStorage = {
  get() {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set(token) {
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch {
      // Storage unavailable: the user will just need to log in again next visit
    }
  },
  clear() {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      // Nothing to clear
    }
  }
};

// A friendly error that carries the HTTP status and any field errors from the server
export class ApiError extends Error {
  constructor(message, status, errors = []) {
    super(message);
    this.name = "ApiError";
    this.status = status; // 0 means "we couldn't even reach the server"
    this.errors = errors; // [{ field, message }] from 422 validation responses
  }
}

// The auth provider registers a function here, to be told when the token stops working
let unauthorizedHandler = null;
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

// Usage: api("/auth/me")   or   api("/auth/login", { method: "POST", body: {...}, auth: false })
export async function api(path, { method = "GET", body, auth = true } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";

  // Attach the login token (the server expects:  Authorization: Bearer <token>)
  const token = auth ? tokenStorage.get() : null;
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
  } catch {
    // fetch only throws when the request never got an answer (server down, no internet)
    throw new ApiError("Cannot reach the server. Check your connection and try again.", 0);
  }

  // Our server always answers in JSON, but we stay careful in case it doesn't
  let payload = null;
  try {
    payload = await response.json();
  } catch {
    // Empty or non-JSON body
  }

  if (!response.ok) {
    // A 401 while we were holding a token means the token is no longer valid: sign out
    if (response.status === 401 && token) {
      tokenStorage.clear();
      unauthorizedHandler?.();
    }

    throw new ApiError(
      payload?.message ?? "Something went wrong. Please try again.",
      response.status,
      payload?.errors ?? []
    );
  }

  return payload;
}