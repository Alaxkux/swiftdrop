// File: server/src/services/paystack.test.js
// Checks the webhook signature rule (no network needed).

import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { signatureIsValid } from "./paystack.js";

process.env.PAYSTACK_SECRET_KEY = "sk_test_unit_test_key";

const body = Buffer.from(JSON.stringify({ event: "charge.success", data: { reference: "SDP-1" } }));
const goodSignature = createHmac("sha512", "sk_test_unit_test_key").update(body).digest("hex");

test("a correctly signed message is accepted", () => {
  assert.equal(signatureIsValid(body, goodSignature), true);
});

test("a wrong or missing signature is refused", () => {
  assert.equal(signatureIsValid(body, "nope"), false);
  assert.equal(signatureIsValid(body, undefined), false);
});

test("a changed message no longer matches its signature", () => {
  const tampered = Buffer.from(body.toString().replace("SDP-1", "SDP-2"));
  assert.equal(signatureIsValid(tampered, goodSignature), false);
});