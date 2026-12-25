// File: server/src/realtime/rooms.test.js
// Checks that the right people (and only the right people) get rung.

import { test } from "node:test";
import assert from "node:assert/strict";
import { roomsForDelivery } from "./rooms.js";

test("a customer's delivery rings the admins, the customer and every rider it was offered to", () => {
  const delivery = {
    customer: { userId: "c1" },
    business: null,
    assignments: [{ rider: { userId: "r1" } }, { rider: { userId: "r2" } }]
  };

  assert.deepEqual(
    new Set(roomsForDelivery(delivery)),
    new Set(["role:ADMIN", "user:c1", "user:r1", "user:r2"])
  );
});

test("a business's delivery rings the business owner", () => {
  const delivery = { customer: null, business: { userId: "b1" }, assignments: [] };

  assert.deepEqual(new Set(roomsForDelivery(delivery)), new Set(["role:ADMIN", "user:b1"]));
});

test("a rider offered the same delivery twice is only rung once", () => {
  const delivery = {
    customer: { userId: "c1" },
    business: null,
    assignments: [{ rider: { userId: "r1" } }, { rider: { userId: "r1" } }]
  };

  assert.equal(roomsForDelivery(delivery).length, 3);
});

test("a delivery with no owner and no riders only rings the admins", () => {
  assert.deepEqual(roomsForDelivery({ customer: null, business: null, assignments: [] }), ["role:ADMIN"]);
});