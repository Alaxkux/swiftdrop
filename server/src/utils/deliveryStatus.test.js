// File: server/src/utils/deliveryStatus.test.js
// Checks the status rules.

import { test } from "node:test";
import assert from "node:assert/strict";
import { ALLOWED_TRANSITIONS, canTransition, assertTransition } from "./deliveryStatus.js";

test("the normal journey is allowed, step by step", () => {
  const journey = ["PENDING", "ASSIGNED", "ACCEPTED", "PICKED_UP", "IN_TRANSIT", "DELIVERED"];
  for (let i = 0; i < journey.length - 1; i++) {
    assert.equal(canTransition(journey[i], journey[i + 1]), true, `${journey[i]} -> ${journey[i + 1]}`);
  }
});

test("skipping steps is not allowed", () => {
  assert.equal(canTransition("PENDING", "DELIVERED"), false);
  assert.equal(canTransition("PENDING", "ACCEPTED"), false);
  assert.equal(canTransition("ASSIGNED", "IN_TRANSIT"), false);
});

test("a declined or expired offer sends the delivery back to PENDING", () => {
  assert.equal(canTransition("ASSIGNED", "PENDING"), true);
});

test("an accepted delivery can be released back to PENDING by an admin", () => {
  assert.equal(canTransition("ACCEPTED", "PENDING"), true);
});

test("once the package is with the rider it cannot go back to PENDING", () => {
  assert.equal(canTransition("PICKED_UP", "PENDING"), false);
  assert.equal(canTransition("IN_TRANSIT", "PENDING"), false);
});

test("finished deliveries cannot move anywhere", () => {
  for (const finished of ["DELIVERED", "CANCELLED", "RETURNED"]) {
    for (const target of Object.keys(ALLOWED_TRANSITIONS)) {
      assert.equal(canTransition(finished, target), false, `${finished} -> ${target}`);
    }
  }
});

test("unknown statuses are never allowed", () => {
  assert.equal(canTransition("NOPE", "PENDING"), false);
  assert.equal(canTransition("PENDING", "NOPE"), false);
});

test("assertTransition throws a 409 error for a bad move", () => {
  assert.throws(() => assertTransition("PENDING", "DELIVERED"), (error) => error.statusCode === 409);
});

test("every target status in the table is itself a known status", () => {
  const known = new Set(Object.keys(ALLOWED_TRANSITIONS));
  for (const targets of Object.values(ALLOWED_TRANSITIONS)) {
    for (const target of targets) assert.ok(known.has(target), `${target} is not a known status`);
  }
});