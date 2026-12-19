// File: client/src/components/AppShell.jsx
// THE frame every page sits in: navy header, optional white nav bar, grey body, footer.
// The body is "flex-1", so on short pages the grey still stretches to fill the whole screen.

import { NavLink } from "react-router";
import Brand from "./Brand.jsx";

// actions: what appears on the right of the header
// nav:     [{ to, label, end }] links for the white bar under the header (leave empty for none)
export default function AppShell({ actions, nav = [], children }) {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <header className="bg-navy text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Brand />
          <div className="flex items-center gap-2 text-sm">{actions}</div>
        </div>
      </header>

      {nav.length > 0 && (
        <nav aria-label="Main navigation" className="border-b border-line bg-white">
          <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4">
            {nav.map((link) => (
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

      {/* flex-1 = take all the leftover height, which pushes the footer to the bottom */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>

      <footer className="border-t border-line bg-white">
        <div className="mx-auto max-w-6xl px-4 py-4 text-xs text-muted">
          © {new Date().getFullYear()} SwiftDrop · Smart delivery management
        </div>
      </footer>
    </div>
  );
}