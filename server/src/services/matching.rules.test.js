// File: server/src/services/matching.rules.test.js
// Checks the matching rules with made-up riders. No database needed.

import { test } from "node:test";
import assert from "node:assert/strict";
import { evaluateRider, rankCandidates } from "./matching.rules.js";

const now = new Date("2026-12-11T10:00:00Z");
const minutesAgo = (m) => new Date(now.getTime() - m * 60000);

// The pickup point every test uses
const pickup = { latitude: 6.6018, longitude: 3.3515 };

// Builds a good rider right next to the pickup. Each test breaks ONE thing.
function makeRider(overrides = {}) {
  return {
    id: "rider-1",
    name: "Test Rider",
    accountActive: true,
    isAvailable: true,
    vehicleType: "MOTORCYCLE",
    lastLatitude: 6.605,
    lastLongitude: 3.356,
    lastLocationAt: minutesAgo(2),
    activeJobs: 0,
    ...overrides
  };
}

function makeContext(overrides = {}) {
  return { pickup, packageSize: "SMALL", now, alreadyOffered: new Set(), ...overrides };
}

test("a good nearby rider is eligible", () => {
  const result = evaluateRider(makeRider(), makeContext());
  assert.equal(result.eligible, true);
  assert.deepEqual(result.reasons, []);
});

test("an unavailable rider is excluded", () => {
  const result = evaluateRider(makeRider({ isAvailable: false }), makeContext());
  assert.ok(result.reasons.includes("NOT_AVAILABLE"));
});

test("an old location is excluded", () => {
  const result = evaluateRider(makeRider({ lastLocationAt: minutesAgo(30) }), makeContext());
  assert.ok(result.reasons.includes("LOCATION_TOO_OLD"));
});

test("a rider with no location is excluded", () => {
  const rider = makeRider({ lastLatitude: null, lastLongitude: null, lastLocationAt: null });
  const result = evaluateRider(rider, makeContext());
  assert.ok(result.reasons.includes("NO_LOCATION"));
});

test("a rider too far from the pickup is excluded", () => {
  // Roughly 20 km away
  const rider = makeRider({ lastLatitude: 6.4474, lastLongitude: 3.47 });
  const result = evaluateRider(rider, makeContext());
  assert.ok(result.reasons.includes("TOO_FAR"));
});

test("a bicycle cannot carry a large package", () => {
  const result = evaluateRider(
    makeRider({ vehicleType: "BICYCLE" }),
    makeContext({ packageSize: "LARGE" })
  );
  assert.ok(result.reasons.includes("VEHICLE_NOT_SUITABLE"));
});

test("a busy rider is excluded", () => {
  const result = evaluateRider(makeRider({ activeJobs: 1 }), makeContext());
  assert.ok(result.reasons.includes("ALREADY_BUSY"));
});

test("a rider already offered this delivery is excluded", () => {
  const result = evaluateRider(
    makeRider(),
    makeContext({ alreadyOffered: new Set(["rider-1"]) })
  );
  assert.ok(result.reasons.includes("ALREADY_OFFERED_THIS_DELIVERY"));
});

test("a rider can fail for several reasons at once", () => {
  const result = evaluateRider(
    makeRider({ isAvailable: false, activeJobs: 2 }),
    makeContext()
  );
  assert.ok(result.reasons.length >= 2);
});

test("ranking puts the closest eligible rider first and drops the rest", () => {
  const near = evaluateRider(makeRider({ id: "near" }), makeContext());
  const mid = evaluateRider(
    makeRider({ id: "mid", lastLatitude: 6.53, lastLongitude: 3.34 }),
    makeContext()
  );
  const offline = evaluateRider(makeRider({ id: "offline", isAvailable: false }), makeContext());

  const ranked = rankCandidates([mid, offline, near]);

  assert.deepEqual(ranked.map((r) => r.riderId), ["near", "mid"]);
});