// File: server/src/realtime/socket.js
// Starts the live (Socket.IO) connection and decides who may connect.

import { Server } from "socket.io";
import prisma from "../config/db.js";
import { verifyToken } from "../utils/token.js";
import { ADMIN_ROOM, userRoom } from "./rooms.js";

// The one live server, shared by the whole app
let io = null;

export function getIo() {
  return io;
}

// setTimeout can't wait longer than about 24 days
const MAX_TIMER_MS = 2 ** 31 - 1;

export function initSocket(httpServer) {
  io = new Server(httpServer, {
    // Only our React app may connect from a browser
    cors: { origin: process.env.CLIENT_URL || "http://localhost:5173" },
    // Clients never send us anything big, so refuse big messages
    maxHttpBufferSize: 1e4
  });

  // The doorman: runs once per connection attempt, BEFORE it is accepted
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (typeof token !== "string" || !token) return next(new Error("unauthorized"));

      // Same check as the REST API: a genuine, unexpired token...
      const payload = verifyToken(token);

      // ...and an account that still exists and is active
      const user = await prisma.user.findUnique({
        where: { id: payload.sub },
        select: { id: true, role: true, isActive: true }
      });
      if (!user || !user.isActive) return next(new Error("unauthorized"));

      socket.data.user = user;
      socket.data.expiresAt = payload.exp * 1000; // the token's expiry, in milliseconds
      next();
    } catch {
      // Bad signature, expired token, anything unexpected: the same short answer, no details
      next(new Error("unauthorized"));
    }
  });

  io.on("connection", (socket) => {
    const { id, role } = socket.data.user;

    // Everyone joins their own private room. Admins also join the admin room.
    // Note: the role is fixed for this connection. A role change takes effect on the next connection.
    socket.join(userRoom(id));
    if (role === "ADMIN") socket.join(ADMIN_ROOM);

    // Hang up when the login expires, so a connection can't outlive its token
    const timer = setTimeout(
      () => socket.disconnect(true),
      Math.min(Math.max(0, socket.data.expiresAt - Date.now()), MAX_TIMER_MS)
    );
    socket.on("disconnect", () => clearTimeout(timer));

    // We deliberately register NO handlers for messages from clients: they can listen, but not talk
  });

  return io;
}