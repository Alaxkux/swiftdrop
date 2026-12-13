// File: server/scripts/raceTest.js
// Run with:  npm run race:test -- <deliveryId>
// Logs in as your admin, then fires 3 "assign" requests AT THE SAME MOMENT for one delivery.
// Expected result: exactly ONE succeeds (201) and the others are refused (409).
// DEV ONLY: it refuses to run in production. The server must be running.

import "dotenv/config";

if (process.env.NODE_ENV === "production") {
  console.error("Refusing to run in production.");
  process.exit(1);
}

const deliveryId = process.argv[2];
if (!deliveryId) {
  console.error("Usage: npm run race:test -- <deliveryId>");
  process.exit(1);
}

const base = `http://localhost:${process.env.PORT || 5000}/api/v1`;

async function main() {
  // Log in as the admin created on Day 12 (credentials come from .env)
  const login = await fetch(`${base}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD })
  });
  const loginBody = await login.json();
  if (!login.ok) throw new Error(`Admin login failed: ${loginBody.message}`);

  const token = loginBody.data.token;

  // One "assign" request
  const fire = async () => {
    const response = await fetch(`${base}/admin/deliveries/${deliveryId}/assign`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: "{}"
    });
    const body = await response.json();
    return { status: response.status, message: body.message };
  };

  // Promise.all starts all three at the same time
  const results = await Promise.all([fire(), fire(), fire()]);

  results.forEach((result, index) => {
    console.log(`Request ${index + 1}: ${result.status} - ${result.message}`);
  });

  const winners = results.filter((result) => result.status === 201).length;
  console.log(winners === 1 ? "\nPASS: exactly one request won." : `\nCHECK THIS: ${winners} requests won.`);
}

main().catch((error) => {
  console.error("Race test failed:", error.message);
  process.exitCode = 1;
});