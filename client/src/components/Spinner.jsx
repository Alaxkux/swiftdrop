// File: client/src/components/Spinner.jsx
// A centred loading indicator for full-page waiting.

export default function Spinner({ label = "Loading..." }) {
  return (
    // role="status" lets screen readers announce the loading message
    <div className="flex min-h-screen items-center justify-center" role="status" aria-live="polite">
      <div className="flex items-center gap-3 text-muted">
        <span
          className="h-5 w-5 animate-spin rounded-full border-2 border-line border-t-brand"
          aria-hidden="true"
        />
        <span>{label}</span>
      </div>
    </div>
  );
}