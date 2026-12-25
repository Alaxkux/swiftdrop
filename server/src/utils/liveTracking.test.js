// File: server/src/utils/liveTracking.test.js
// Checks the rule for when a rider's location may be shown.

import { test } from "node:test";
import assert from "node:assert/strict";
import { isOnTheWay } from "./liveTracking.js";

test("the rider's location may be shown once the package is picked up and while in transit", () => {
  assert.equal(isOnTheWay("PICKED_UP"), true);
  assert.equal(isOnTheWay("IN_TRANSIT"), true);
});

test("it is never shown before pickup or after the delivery is over", () => {
  for (const status of ["PENDING", "ASSIGNED", "ACCEPTED", "DELIVERED", "FAILED", "CANCELLED", "RETURNED"]) {
    assert.equal(isOnTheWay(status), false, status);
  }
});

test("unknown statuses never show it", () => {
  assert.equal(isOnTheWay("NOPE"), false);
  assert.equal(isOnTheWay(undefined), false);
});