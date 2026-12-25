// File: server/src/services/paystack.js
// The only file that talks to Paystack. Uses Node's built-in fetch.

import { createHmac, timingSafeEqual } from "node:crypto";
import AppError from "../utils/AppError.js";

const BASE_URL = "https://api.paystack.co";

// Read the key only when needed, so the server can still start without payments set up
function secretKey() {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) throw new AppError("Payments are not set up on this server", 503);
  return key;
}

// One helper for every call: adds the key, a timeout, and turns every failure into a friendly error
async function call(path, options = {}) {
  let response;

  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers: { Authorization: `Bearer ${secretKey()}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(15000) // never wait forever
    });
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError("The payment provider could not be reached. Please try again.", 502);
  }

  const body = await response.json().catch(() => null);

  if (!response.ok || !body?.status) {
    throw new AppError("The payment provider refused the request", 502);
  }

  return body.data;
}

// Starts a payment. Returns { authorization_url, reference, ... }. amountKobo is in kobo.
export function initializeTransaction({ email, amountKobo, reference, callbackUrl }) {
  return call("/transaction/initialize", {
    method: "POST",
    body: JSON.stringify({ email, amount: amountKobo, reference, callback_url: callbackUrl, currency: "NGN" })
  });
}

// Asks Paystack what really happened to a payment
export function verifyTransaction(reference) {
  return call(`/transaction/verify/${encodeURIComponent(reference)}`);
}

// Is this webhook really from Paystack? They sign the EXACT bytes they send (HMAC SHA-512).
export function signatureIsValid(rawBody, signature) {
  const expected = createHmac("sha512", secretKey()).update(rawBody).digest("hex");

  const a = Buffer.from(expected);
  const b = Buffer.from(String(signature ?? ""));

  // timingSafeEqual needs equal lengths, and compares in constant time so timing can't leak anything
  return a.length === b.length && timingSafeEqual(a, b);
}