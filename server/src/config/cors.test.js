// File: server/src/config/cors.test.js
// Checks the allow-list of websites.

import { test } from "node:test";
import assert from "node:assert/strict";
import { buildCorsOptions, parseOrigins } from "./cors.js";

// Runs the origin check and returns whether it said yes
function allowed(options, origin) {
  let answer;
  options.origin(origin, (error, ok) => {
    answer = ok;
  });
  return answer;
}

test("origins are split and trimmed", () => {
  assert.deepEqual(parseOrigins(" https://a.com , https://b.com ,"), ["https://a.com", "https://b.com"]);
  assert.deepEqual(parseOrigins(undefined), []);
});

test("a listed website is allowed and an unknown one is not", () => {
  const options = buildCorsOptions(["https://swiftdrop.app"]);
  assert.equal(allowed(options, "https://swiftdrop.app"), true);
  assert.equal(allowed(options, "https://evil.example"), false);
});

test("requests with no origin (Postman, curl) pass through", () => {
  assert.equal(allowed(buildCorsOptions(["https://swiftdrop.app"]), undefined), true);
});