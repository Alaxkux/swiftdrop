// File: client/src/pages/PortalHome.jsx
// A placeholder landing page for each portal. The real dashboards replace these in later days.

import { useAuth } from "../hooks/useAuth.js";

export default function PortalHome({ title, description }) {
  const { user } = useAuth();

  return (
    <section className="rounded-2xl border border-line bg-white p-6 shadow-sm">
      <h1 className="text-xl font-semibold">{title}</h1>
      <p className="mt-2 text-sm text-muted">Welcome, {user.name}.</p>
      <p className="mt-1 text-sm text-muted">{description}</p>
    </section>
  );
}