// File: client/src/hooks/useCountdown.js
// Counts down to a time, once a second. Returns the seconds left (never below 0), or null if no time was given.
// Note: this uses the DEVICE clock, so it's a hint for the user. The server decides what's really expired.

import { useEffect, useState } from "react";

export function useCountdown(targetIso) {
  const target = targetIso ? new Date(targetIso).getTime() : null;
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (target === null) return;

    // Tick once a second, and always clean up the timer
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [target]);

  if (target === null) return null;

  return Math.max(0, Math.ceil((target - now) / 1000));
}