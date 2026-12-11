// File: server/src/utils/geo.test.js
// Checks the distance formula against distances we already know.

import { test } from "node:test";
import assert from "node:assert/strict";
import { haversineKm } from "./geo.js";

test("same point is 0 km away", () => {
  assert.equal(haversineKm(6.6018, 3.3515, 6.6018, 3.3515), 0);
});

test("one degree of latitude is about 111 km", () => {
  const distance = haversineKm(0, 0, 1, 0);
  assert.ok(Math.abs(distance - 111.19) < 0.1, `got ${distance}`);
});

test("London to Paris is roughly 343 km", () => {
  const distance = haversineKm(51.5074, -0.1278, 48.8566, 2.3522);
  assert.ok(distance > 340 && distance < 347, `got ${distance}`);
});

test("distance is the same in both directions", () => {
  const there = haversineKm(6.6018, 3.3515, 6.4474, 3.47);
  const back = haversineKm(6.4474, 3.47, 6.6018, 3.3515);
  assert.ok(Math.abs(there - back) < 1e-9);
});