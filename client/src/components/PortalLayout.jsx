// File: client/src/components/PortalLayout.jsx
// The frame around every portal page: a header, a navigation bar, and the page itself.

import { NavLink, Outlet } from "react-router";
import { useAuth } from "../hooks/useAuth.js";
import { ROLE_LABEL, ROLE_NAV } from "../lib/roles.js";

export default function PortalLayout() {
  const { user, logout } = useAuth();

  // The links this kind of user sees (an empty list shows no bar at all)
  const links = ROLE_NAV[user.role] ?? [];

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

      {links.length > 0 && (
        <nav aria-label="Portal navigation" className="border-b border-line bg-white">
          <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                // NavLink tells us whether this link matches the current page, so we can highlight it
                className={({ isActive }) =>
                  `whitespace-nowrap border-b-2 px-3 py-3 text-sm font-medium transition ${
                    isActive ? "border-brand text-brand" : "border-transparent text-muted hover:text-ink"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>
        </nav>
      )}

      {/* The current portal page appears here */}
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}