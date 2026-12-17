// File: client/src/hooks/useAuth.js
// The shortcut every component uses to open the auth box:  const { user, login } = useAuth();

import { useContext } from "react";
import { AuthContext } from "../context/authContext.js";

export function useAuth() {
  const context = useContext(AuthContext);

  // Catches the mistake of using this outside <AuthProvider>
  if (!context) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }

  return context;
}