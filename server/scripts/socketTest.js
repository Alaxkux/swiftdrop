// File: server/scripts/socketTest.js
// Run with:  npm run socket:test              (no token: should be REFUSED)
//            npm run socket:test -- <token>   (a real login token: should connect)
// Connects like a browser would and prints every "refresh" it hears for 20 seconds.
// DEV ONLY: it refuses to run in production.

import "dotenv/config";
import { io } from "socket.io-client";

if (process.env.NODE_ENV === "production") {
  console.error("Refusing to run in production.");
  process.exit(1);
}

const token = process.argv[2];

const socket = io(`http://localhost:${process.env.PORT || 5000}`, {
  auth: token ? { token } : {},
  reconnection: false // we want a single clear answer, not endless retries
});

socket.on("connect", () => {
  console.log("Connected. Listening for 20 seconds. Make a change in the app!");
  setTimeout(() => socket.disconnect(), 20000);
});

socket.on("refresh", () => console.log(new Date().toLocaleTimeString(), "refresh received"));

socket.on("connect_error", (error) => console.log("Refused:", error.message));

socket.on("disconnect", (reason) => console.log("Disconnected:", reason));