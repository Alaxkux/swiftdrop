// File: server/src/utils/pricing.test.js
// Checks the price list.

import { test } from "node:test";
import assert from "node:assert/strict";
import { PRICE_KOBO, priceForSize } from "./pricing.js";

test("every size has a positive whole-number price", () => {
  for (const [size, price] of Object.entries(PRICE_KOBO)) {
    assert.ok(Number.isInteger(price) && price > 0, size);
  }
});

test("bigger packages cost more", () => {
  assert.ok(priceForSize("SMALL") < priceForSize("MEDIUM"));
  assert.ok(priceForSize("MEDIUM") < priceForSize("LARGE"));
  assert.ok(priceForSize("LARGE") < priceForSize("EXTRA_LARGE"));
});

test("an unknown size throws instead of guessing", () => {
  assert.throws(() => priceForSize("HUGE"));
});