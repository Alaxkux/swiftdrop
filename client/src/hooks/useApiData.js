// File: client/src/hooks/useApiData.js
// Loads data from the server and tracks the three "moods": loading, error and success.
//
//   const { data, error, loading, reload } = useApiData("/deliveries");
//
// Options:
//   auth       - send the login token? (false for public pages)
//   pollMs     - re-check every N milliseconds (0 = never)
//   shouldPoll - a function (data) => true/false. Return false to stop re-checking.
//                Define it OUTSIDE your component, so the timer isn't restarted on every render.

import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "../lib/api.js";

export function useApiData(path, { auth = true, pollMs = 0, shouldPoll } = {}) {
  const [state, setState] = useState({ data: null, error: null, loading: true });

  // The newest data, readable inside the timer without restarting it
  const latestData = useRef(null);

  // Every request gets a number. Only the NEWEST request may update the screen,
  // so a slow, older answer can never overwrite a newer one.
  const requestCounter = useRef(0);

  // "silent" loads (the automatic re-checks) don't flash the loading state
  const load = useCallback(
    async (silent = false) => {
      const requestId = ++requestCounter.current;

      if (!silent) {
        latestData.current = null;
        setState({ data: null, error: null, loading: true });
      }

      try {
        const response = await api(path, { auth });

        if (requestId !== requestCounter.current) return; // a newer request has started: ignore this answer

        latestData.current = response.data;
        setState({ data: response.data, error: null, loading: false });
      } catch (error) {
        if (requestId !== requestCounter.current) return;

        // A failed automatic re-check keeps showing the data we already have
        if (silent) return;

        setState({ data: null, error, loading: false });
      }
    },
    [path, auth]
  );

  // Load when the screen opens (or when the path changes).
  // The cleanup bumps the counter, so any answer still on its way is ignored.
  useEffect(() => {
    load();

    return () => {
      requestCounter.current += 1;
    };
  }, [load]);

  // Optional automatic re-checking
  useEffect(() => {
    if (!pollMs) return;

    const timer = setInterval(() => {
      if (document.hidden) return; // nobody is looking at this tab, so don't bother the server
      if (shouldPoll && !shouldPoll(latestData.current)) return; // finished: stop re-checking

      load(true);
    }, pollMs);

    return () => clearInterval(timer); // always clean up timers
  }, [pollMs, shouldPoll, load]);

  // A stable "try again" function for retry buttons
  const reload = useCallback(() => load(false), [load]);

  return { ...state, reload };
}