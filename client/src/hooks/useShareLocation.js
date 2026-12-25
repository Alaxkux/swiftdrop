// File: client/src/hooks/useShareLocation.js
// While "enabled", watches the rider's position and sends it to the server every 10 seconds.
//
//   const { status, error } = useShareLocation(enabled);
//   status: "off" | "waiting" (finding position) | "sharing" | "error"

import { useEffect, useState } from "react";
import { api } from "../lib/api.js";
import { describeLocationError } from "../lib/geo.js";

const SEND_EVERY_MS = 10000;

export function useShareLocation(enabled) {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const supported = typeof navigator !== "undefined" && "geolocation" in navigator;

  useEffect(() => {
    if (!enabled || !supported) return;

    let latest = null; // the newest position the browser gave us
    let firstSent = false;
    let stopped = false;

    // Sends the newest position (does nothing until we have one)
    async function send() {
      if (!latest || stopped) return;

      try {
        await api("/rider/location", { method: "POST", body: latest });

        if (!stopped) {
          setSent(true);
          setError("");
        }
      } catch (err) {
        if (!stopped) setError(describeLocationError(err));
      }
    }

    // watchPosition only speaks when the rider MOVES, so we keep the latest position here...
    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        latest = { latitude: position.coords.latitude, longitude: position.coords.longitude };

        // ...and send the very first one straight away
        if (!firstSent) {
          firstSent = true;
          send();
        }
      },
      (geoError) => {
        if (!stopped) setError(describeLocationError(geoError));
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 }
    );

    // ...and ALSO send it every 10 seconds, even if the rider is standing still,
    // otherwise the customer would see "updated 4 min ago" for a rider waiting at a junction
    const timer = setInterval(send, SEND_EVERY_MS);

    // Switched off, or the page closed: stop everything
    return () => {
      stopped = true;
      navigator.geolocation.clearWatch(watchId);
      clearInterval(timer);
      setSent(false);
      setError("");
    };
  }, [enabled, supported]);

  if (!enabled) return { status: "off", error: "" };
  if (!supported) return { status: "error", error: "This browser can't share your location." };
  if (error) return { status: "error", error };

  return { status: sent ? "sharing" : "waiting", error: "" };
}