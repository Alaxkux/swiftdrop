// File: client/src/components/EmptyState.jsx
// What a Card shows when there's nothing to list yet. Never leave a blank gap: say what's going on.

export default function EmptyState({ icon = "📭", title, text, action }) {
  return (
    <div className="px-4 py-10 text-center">
      <p className="text-3xl" aria-hidden="true">
        {icon}
      </p>
      <p className="mt-3 font-medium text-ink">{title}</p>
      {text && <p className="mx-auto mt-1 max-w-sm text-sm text-muted">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}