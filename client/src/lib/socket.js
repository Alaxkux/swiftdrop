// File: client/src/lib/socket.js
// Creates the live connection to the server.

import { io } from "socket.io-client";

// The server's address WITHOUT the "/api/v1" part (Socket.IO lives at the root)
const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5000/api/v1";
const SOCKET_URL = new URL(API_URL).origin;

export function createSocket(token) {
  return io(SOCKET_URL, {
    auth: { token }, // our login token, checked by the server's doorman
    autoConnect: false // we connect on purpose, once everything is set up
  });
}