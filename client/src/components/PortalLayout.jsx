// File: client/src/components/PortalLayout.jsx
// The frame for logged-in portals: the same AppShell, with the user's name, role and a navigation bar.

import { Outlet } from "react-router";
import AppShell from "./AppShell.jsx";
import HeaderAction from "./HeaderAction.jsx";
import LiveBadge from "./LiveBadge.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { ROLE_LABEL, ROLE_NAV } from "../lib/roles.js";

export default function PortalLayout() {
  const { user, logout } = useAuth();

  return (
    <AppShell
      // The links this kind of user sees (an empty list shows no bar at all)
      nav={ROLE_NAV[user.role] ?? []}
      actions={
        <>
          <LiveBadge />
          {/* React escapes text automatically, so a name can't inject HTML here */}
          <span className="hidden text-white/80 sm:inline">{user.name}</span>
          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-medium text-white">
            {ROLE_LABEL[user.role]}
          </span>
          <HeaderAction outlined onClick={logout}>
            Log out
          </HeaderAction>
        </>
      }
    >
      {/* The current portal page appears here */}
      <Outlet />
    </AppShell>
  );
}