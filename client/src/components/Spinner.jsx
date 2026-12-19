// File: client/src/components/Spinner.jsx
// A full-page loading indicator, shown inside the normal page frame.

import AppShell from "./AppShell.jsx";

export default function Spinner({ label = "Loading..." }) {
  return (
    <AppShell>
      {/* role="status" lets screen readers announce the loading message */}
      <div className="flex items-center justify-center gap-3 py-24 text-muted" role="status" aria-live="polite">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-line border-t-brand" aria-hidden="true" />
        <span>{label}</span>
      </div>
    </AppShell>
  );
}