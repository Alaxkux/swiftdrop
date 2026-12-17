// File: client/src/pages/NotFound.jsx
// Shown for any address that doesn't exist.

import { Link } from "react-router";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <p className="text-5xl font-bold text-navy">404</p>
      <p className="mt-2 text-muted">We couldn't find that page.</p>
      <Link to="/" className="mt-4 text-sm font-medium text-brand hover:underline">
        Go back home
      </Link>
    </main>
  );
}