// File: server/scripts/webhookTest.js
// Run with:  npm run webhook:test            (or:  npm run webhook:test -- <a payment reference>)
// Pretends to be Paystack: sends a BADLY signed and then a CORRECTLY signed "charge.success" message.
// Expected: 401 for the bad one, 200 for the good one.
// (A reference that really exists but wasn't paid stays unpaid, because the server asks Paystack.)
// DEV ONLY: it refuses to run in production.

import "dotenv/config";
import { createHmac } from "node:crypto";

if (process.env.NODE_ENV === "production") {
  console.error("Refusing to run in production.");
  process.exit(1);
}

const key = process.env.PAYSTACK_SECRET_KEY;
if (!key) {
  console.error("Set PAYSTACK_SECRET_KEY in server/.env first.");
  process.exit(1);
}

const body = JSON.stringify({ event: "charge.success", data: { reference: process.argv[2] ?? "SDP-does-not-exist" } });
const url = `http://localhost:${process.env.PORT || 5000}/api/v1/payments/webhook`;

async function send(label, signature) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-paystack-signature": signature },
    body
  });

  console.log(label, response.status);
}

await send("Bad signature (expect 401):", "not-a-real-signature");
await send("Good signature (expect 200):", createHmac("sha512", key).update(body).digest("hex"));