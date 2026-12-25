// File: server/src/config/env.test.js
// Checks the startup safety rules.

import { test } from "node:test";
import assert from "node:assert/strict";
import { validateEnv } from "./env.js";

const good = {
  DATABASE_URL: "postgresql://x",
  JWT_SECRET: "a".repeat(48),
  CLIENT_URL: "http://localhost:5173"
};

test("good settings have no problems", () => {
  assert.deepEqual(validateEnv(good), []);
});

test("missing settings are named", () => {
  const problems = validateEnv({});
  assert.equal(problems.length, 3);
  assert.ok(problems.some((p) => p.includes("JWT_SECRET")));
});

test("a short JWT secret is refused", () => {
  assert.ok(validateEnv({ ...good, JWT_SECRET: "short" }).some((p) => p.includes("32")));
});

test("production needs https websites only", () => {
  assert.ok(validateEnv({ ...good, NODE_ENV: "production" }).some((p) => p.includes("https")));
  assert.deepEqual(validateEnv({ ...good, NODE_ENV: "production", CLIENT_URL: "https://swiftdrop.app" }), []);
});