// File: server/src/utils/token.js
// Creates and checks login tokens (JWTs).

import "dotenv/config"; // makes sure .env values are loaded
import jwt from "jsonwebtoken";

// Stop the app immediately if the secret is missing, instead of failing mysteriously later
if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is missing in server/.env");
}

// Makes a token for a user. "sub" (subject) holds the user's id.
export function signToken(user) {
  return jwt.sign(
    { role: user.role }, // extra info stored inside the token
    process.env.JWT_SECRET, // our private stamp
    {
      subject: user.id,
      expiresIn: process.env.JWT_EXPIRES_IN || "1d",
      algorithm: "HS256"
    }
  );
}

// Checks a token is genuine and not expired. Throws an error if it isn't.
export function verifyToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
}