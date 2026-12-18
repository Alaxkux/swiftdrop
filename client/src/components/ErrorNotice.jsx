// File: client/src/components/ErrorNotice.jsx
// A red error box, with an optional "Try again" button.

export default function ErrorNotice({ message, onRetry }) {
  return (
    // role="alert" makes screen readers announce the problem straight away
    <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
      <p>{message}</p>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-2 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-100"
        >
          Try again
        </button>
      )}
    </div>
  );
}