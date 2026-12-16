// File: server/src/utils/publicStatus.test.js
// Checks the customer timeline.

import { test } from "node:test";
import assert from "node:assert/strict";
import { buildPublicTimeline, getPublicLabel } from "./publicStatus.js";

// A made-up time, "minute" minutes after 09:00
const at = (minute) => new Date(Date.UTC(2026, 11, 14, 9, minute));

test("a full journey shows every customer-facing step in order", () => {
  const history = [
    { status: "PENDING", createdAt: at(0) },
    { status: "ASSIGNED", createdAt: at(1) },
    { status: "ACCEPTED", createdAt: at(2) },
    { status: "PICKED_UP", createdAt: at(10) },
    { status: "IN_TRANSIT", createdAt: at(12) },
    { status: "DELIVERED", createdAt: at(40) }
  ];

  const statuses = buildPublicTimeline(history).map((step) => step.status);

  assert.deepEqual(statuses, ["PENDING", "ACCEPTED", "PICKED_UP", "IN_TRANSIT", "DELIVERED"]);
});

test("declined or expired offers do not show up for the customer", () => {
  const history = [
    { status: "PENDING", createdAt: at(0) },
    { status: "ASSIGNED", createdAt: at(1) },
    { status: "PENDING", createdAt: at(2) }, // offer declined, back in the queue
    { status: "ASSIGNED", createdAt: at(3) },
    { status: "ACCEPTED", createdAt: at(4) }
  ];

  const statuses = buildPublicTimeline(history).map((step) => step.status);

  assert.deepEqual(statuses, ["PENDING", "ACCEPTED"]);
});

test("the first step is labelled 'Delivery request received'", () => {
  const [first] = buildPublicTimeline([{ status: "PENDING", createdAt: at(0) }]);

  assert.equal(first.label, "Delivery request received");
});

test("internal notes never leak into the customer timeline", () => {
  const history = [
    { status: "PENDING", note: "secret admin note", createdAt: at(0) },
    { status: "FAILED", note: "Recipient unreachable, gate code 4471", createdAt: at(5) }
  ];

  const timeline = buildPublicTimeline(history);
  const asText = JSON.stringify(timeline);

  assert.equal(asText.includes("secret"), false);
  assert.equal(asText.includes("4471"), false);
  // Each step has exactly these three fields and nothing else
  assert.deepEqual(Object.keys(timeline[1]), ["status", "label", "at"]);
  assert.equal(getPublicLabel("FAILED"), "Delivery attempt failed");
});

test("a rider taken off the job disappears from the customer timeline", () => {
  const history = [
    { status: "PENDING", createdAt: at(0) },
    { status: "ASSIGNED", createdAt: at(1) },
    { status: "ACCEPTED", createdAt: at(2) },
    { status: "PENDING", createdAt: at(8) }, // an admin released the delivery
    { status: "ASSIGNED", createdAt: at(9) }
  ];

  const statuses = buildPublicTimeline(history).map((step) => step.status);

  assert.deepEqual(statuses, ["PENDING"]);
});