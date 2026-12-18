// File: client/src/components/AuthCard.jsx
// The centred card layout shared by the login and register pages.

import { Link } from "react-router";

export default function AuthCard({ title, subtitle, children, footer }) {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        {/* Brand */}
        <div className="mb-6 text-center">
          <p className="text-2xl font-bold text-navy">
            Swift<span className="text-brand">Drop</span> 🚚
          </p>
          <p className="mt-1 text-sm text-muted">Smart delivery management</p>
        </div>

        {/* The card */}
        <div className="rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-xl font-semibold text-ink">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
          <div className="mt-6">{children}</div>
        </div>

        {footer && <p className="mt-4 text-center text-sm text-muted">{footer}</p>}

        {/* Anyone can track a package, no account needed */}
        <p className="mt-2 text-center text-sm text-muted">
          Just checking on a package?{" "}
          <Link to="/track" className="font-medium text-brand hover:underline">
            Track a package
          </Link>
        </p>
      </div>
    </main>
  );
}