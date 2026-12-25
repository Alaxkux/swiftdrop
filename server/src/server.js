// File: server/src/server.js
// Starts the server. It refuses to start if the settings aren't safe.

import "dotenv/config";
import http from "node:http";
import { validateEnv } from "./config/env.js";

// Check the settings BEFORE loading anything else that uses them
const problems = validateEnv();
if (problems.length > 0) {
  console.error("SwiftDrop can't start safely:");
  problems.forEach((problem) => console.error(` - ${problem}`));
  process.exit(1);
}

// Imported after the check, so a bad setting can never half-start the app
const { default: app } = await import("./app.js");
const { initSocket } = await import("./realtime/socket.js");

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);
initSocket(server);

server.listen(PORT, () => {
  console.log(`SwiftDrop API running on port ${PORT}`);
});