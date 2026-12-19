// File: client/src/components/PublicLayout.jsx
// The frame for pages anyone can open (login, sign up, tracking, "not found").
// It's the SAME AppShell as the portals, with different buttons in the header.

import { Outlet } from "react-router";
import AppShell from "./AppShell.jsx";
import HeaderAction from "./HeaderAction.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { homeFor } from "../lib/roles.js";

export default function PublicLayout() {
  const { user } = useAuth();

  return (
    <AppShell
      actions={
        user ? (
          // Already logged in: just offer a way back to their portal
          <HeaderAction to={homeFor(user.role)} outlined>
            My portal
          </HeaderAction>
        ) : (
          <>
            <HeaderAction to="/track">Track a package</HeaderAction>
            <HeaderAction to="/login">Log in</HeaderAction>
            <HeaderAction to="/register" outlined>
              Sign up
            </HeaderAction>
          </>
        )
      }
    >
      {/* The current public page appears here */}
      <Outlet />
    </AppShell>
  );
}