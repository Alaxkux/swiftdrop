// File: client/src/components/ErrorNotice.jsx
// A red error box, with an optional "Try again" button.

import Button from "./Button.jsx";

export default function ErrorNotice({ message, onRetry }) {
  return (
    // role="alert" makes screen readers announce the problem straight away
    <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
      <p>{message}</p>

      {onRetry && (
        <div className="mt-3">
          <Button variant="secondary" size="sm" onClick={onRetry}>
            Try again
          </Button>
        </div>
      )}
    </div>
  );
}