// File: client/src/hooks/useApiData.js
// Loads data from the server and tracks the three "moods": loading, error and success.
//
//   const { data, error, loading, reload, refresh } = useApiData("/deliveries");
//
// Options:
//   auth       - send the login token? (false for public pages)
//   pollMs     - re-check every N milliseconds (0 = never)
//   shouldPoll - a function (data) => true/false. Return false to stop re-checking.
//                Define it OUTSIDE your component, so the timer isn't restarted on every render.
//
// reload()  = start over with the loading state (good for a "Try again" button)
// refresh() = fetch quietly with no loading flash (good right after the user does something)
//
// LIVE UPDATES: for logged-in requests, when the server rings the "refresh" doorbell the data is
// quietly re-fetched. While the live connection works, the timer slows down to a safety net.

import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "../lib/api.js";
import { useLive } from "./useLive.js";

export function useApiData(path, { auth = true, pollMs = 0, shouldPoll } = {}) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const { connected, subscribe } = useLive();

  // The newest data, readable inside the timer without restarting it
  const latestData = useRef(null);

  // Every request gets a number. Only the NEWEST request may update the screen,
  // so a slow, older answer can never overwrite a newer one.
  const requestCounter = useRef(0);

  // "silent" loads (re-checks and refreshes) don't flash the loading state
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

        // A failed quiet re-check keeps showing the data we already have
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

  // LIVE: when the server rings the doorbell, quietly re-fetch (public pages have no live connection)
  useEffect(() => {
    if (!auth) return;

    let timer = null;

    const unsubscribe = subscribe(() => {
      // Several rings close together become ONE re-fetch
      clearTimeout(timer);
      timer = setTimeout(() => load(true), 250);
    });

    return () => {
      clearTimeout(timer);
      unsubscribe();
    };
  }, [auth, subscribe, load]);

  // While the live connection works, the timer is only a slow safety net (6x slower)
  const effectivePollMs = pollMs && auth && connected ? pollMs * 6 : pollMs;

  // Optional automatic re-checking
  useEffect(() => {
    if (!effectivePollMs) return;

    const timer = setInterval(() => {
      if (document.hidden) return; // nobody is looking at this tab, so don't bother the server
      if (shouldPoll && !shouldPoll(latestData.current)) return; // finished: stop re-checking

      load(true);
    }, effectivePollMs);

    return () => clearInterval(timer); // always clean up timers
  }, [effectivePollMs, shouldPoll, load]);

  const reload = useCallback(() => load(false), [load]);
  const refresh = useCallback(() => load(true), [load]);

  return { ...state, reload, refresh };
}