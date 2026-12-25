// File: server/src/config/env.js
// Checks the settings the server can't run safely without. Returns a list of problems (empty = fine).

const REQUIRED = ["DATABASE_URL", "JWT_SECRET", "CLIENT_URL"];

// "env" is a parameter so the tests can pass in fake settings
export function validateEnv(env = process.env) {
  const problems = [];

  for (const name of REQUIRED) {
    if (!env[name]) problems.push(`${name} is missing`);
  }

  // A short secret is easy to guess, which would let someone forge login tokens
  if (env.JWT_SECRET && env.JWT_SECRET.length < 32) {
    problems.push("JWT_SECRET must be at least 32 characters");
  }

  // In production, every allowed website must use https
  if (env.NODE_ENV === "production" && env.CLIENT_URL) {
    const insecure = env.CLIENT_URL.split(",").some((origin) => origin.trim().startsWith("http://"));
    if (insecure) problems.push("CLIENT_URL must use https in production");
  }

  return problems;
}