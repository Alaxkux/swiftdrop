// File: client/src/components/PortalLayout.jsx
// The frame around every portal page: a header with the user's name, role and a logout button.

import { Outlet } from "react-router";
import { useAuth } from "../hooks/useAuth.js";
import { ROLE_LABEL } from "../lib/roles.js";

export default function PortalLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen">
      <header className="bg-navy text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <p className="text-lg font-bold">
            Swift<span className="text-accent">Drop</span>
          </p>

          <div className="flex items-center gap-3 text-sm">
            {/* React escapes text automatically, so a name can't inject HTML here */}
            <span className="hidden text-white/80 sm:inline">{user.name}</span>
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-medium">
              {ROLE_LABEL[user.role]}
            </span>
            <button
              type="button"
              onClick={logout}
              className="rounded-lg border border-white/20 px-3 py-1.5 text-xs font-medium transition hover:bg-white/10"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      {/* The current portal page appears here */}
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}