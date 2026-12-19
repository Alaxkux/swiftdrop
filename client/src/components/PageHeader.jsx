// File: client/src/components/PageHeader.jsx
// The title block at the top of every page: optional back link, title, subtitle and action buttons.
//   <PageHeader title="My deliveries" actions={<Button to="/new">New</Button>} back={{ to: "/", label: "Home" }} />

import { Link } from "react-router";

export default function PageHeader({ title, subtitle, actions, back }) {
  return (
    <div className="mb-6">
      {back && (
        <Link to={back.to} className="mb-2 inline-block text-sm font-medium text-brand hover:underline">
          ← {back.label}
        </Link>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-ink">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
        </div>

        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </div>
  );
}