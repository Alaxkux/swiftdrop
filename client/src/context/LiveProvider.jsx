// File: client/src/context/LiveProvider.jsx
// Opens the live connection while someone is logged in, and rings every subscriber
// when the server sends "refresh" or "location".

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "../hooks/useAuth.js";
import { tokenStorage } from "../lib/api.js";
import { createSocket } from "../lib/socket.js";
import { LiveContext } from "./liveContext.js";

export function LiveProvider({ children }) {
  const { user } = useAuth();
  const [connected, setConnected] = useState(false);

  // Who wants to hear which doorbell: a Map of  eventName -> Set of listeners
  const listeners = useRef(new Map());

  // Add a listener for an event ("refresh" unless said otherwise). Returns a function that removes it.
  const subscribe = useCallback((listener, eventName = "refresh") => {
    const group = listeners.current.get(eventName) ?? new Set();
    group.add(listener);
    listeners.current.set(eventName, group);

    return () => {
      group.delete(listener);
    };
  }, []);

  const userId = user?.id ?? null;

  // Connect when someone logs in, disconnect when they log out (or switch accounts)
  useEffect(() => {
    if (!userId) return;

    const token = tokenStorage.get();
    if (!token) return;

    const socket = createSocket(token);
    let hasConnectedBefore = false;

    // Rings everyone listening to one event, passing along whatever the server sent with it
    const ring = (eventName) => (payload) => {
      listeners.current.get(eventName)?.forEach((listener) => listener(payload));
    };

    socket.on("connect", () => {
      setConnected(true);

      // After a RECONNECT we may have missed events, so ring everything once to catch up
      if (hasConnectedBefore) {
        ring("refresh")();
        ring("location")();
      }
      hasConnectedBefore = true;
    });

    socket.on("disconnect", () => setConnected(false));

    socket.on("connect_error", (error) => {
      setConnected(false);

      // The server said our login isn't valid. Stop retrying: the normal API will sign us out.
      if (error.message === "unauthorized") socket.disconnect();
    });

    // THE doorbells
    socket.on("refresh", ring("refresh"));
    socket.on("location", ring("location"));

    socket.connect();

    return () => {
      socket.disconnect();
      setConnected(false);
    };
  }, [userId]);

  const value = useMemo(() => ({ connected, subscribe }), [connected, subscribe]);

  return <LiveContext value={value}>{children}</LiveContext>;
}