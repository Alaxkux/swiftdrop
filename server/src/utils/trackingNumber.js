// File: server/src/utils/trackingNumber.js
// Makes tracking numbers like  SD-20261208-K7M2QX

import { randomInt } from "node:crypto";

// Letters and digits WITHOUT lookalikes (no 0/O, 1/I/L), so numbers are easy to read out loud
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function generateTrackingNumber() {
  // Today's date as YYYYMMDD (e.g. 20261208)
  const date = new Date().toISOString().slice(0, 10).replaceAll("-", "");

  // 6 random characters. randomInt is cryptographically secure, so it's hard to guess.
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += ALPHABET[randomInt(0, ALPHABET.length)];
  }

  return `SD-${date}-${code}`;
}