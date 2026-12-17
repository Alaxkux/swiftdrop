// File: client/src/context/AuthProvider.jsx
// Keeps track of who is logged in and offers login, register and logout to the whole app.

import { useCallback, useEffect, useMemo, useState } from "react";
import { api, tokenStorage, setUnauthorizedHandler } from "../lib/api.js";
import { AuthContext } from "./authContext.js";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  // "loading" is true while we check whether a SAVED token is still valid.
  // Without it, every page refresh would flash the login page for a moment.
  const [loading, setLoading] = useState(() => Boolean(tokenStorage.get()));

  // When the app first opens: if there's a saved token, ask the server who it belongs to
  useEffect(() => {
    if (!tokenStorage.get()) return;

    // "cancelled" stops us from using an answer that arrives after the component is gone
    let cancelled = false;

    api("/auth/me")
      .then((response) => {
        if (!cancelled) setUser(response.data.user);
      })
      .catch(() => {
        // A 401 has already cleared the bad token. Any other error just means "not signed in".
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // If the server ever rejects our token while we're using the app, sign the user out
  useEffect(() => {
    setUnauthorizedHandler(() => setUser(null));
    return () => setUnauthorizedHandler(null);
  }, []);

  const login = useCallback(async (email, password) => {
    const response = await api("/auth/login", {
      method: "POST",
      body: { email, password },
      auth: false // we have no token yet, so don't send one
    });

    tokenStorage.set(response.data.token);
    setUser(response.data.user);
    return response.data.user;
  }, []);

  const register = useCallback(async (details) => {
    const response = await api("/auth/register", {
      method: "POST",
      body: details,
      auth: false
    });

    // Signing up also logs you in
    tokenStorage.set(response.data.token);
    setUser(response.data.user);
    return response.data.user;
  }, []);

  // Logging out only forgets the token in THIS browser.
  // (Our tokens expire by themselves. A server-side "revoke" is a later hardening step.)
  const logout = useCallback(() => {
    tokenStorage.clear();
    setUser(null);
  }, []);

  // useMemo keeps the same object between renders, so components don't re-render for nothing
  const value = useMemo(
    () => ({ user, loading, login, register, logout }),
    [user, loading, login, register, logout]
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}