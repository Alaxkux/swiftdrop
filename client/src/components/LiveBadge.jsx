// File: client/src/components/LiveBadge.jsx
// A small "Live" indicator for the header, so people know updates arrive by themselves.

import { useLive } from "../hooks/useLive.js";

export default function LiveBadge() {
  const { connected } = useLive();

  return (
    // role="status" lets screen readers announce when it changes
    <span
      role="status"
      className="hidden items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-medium text-white sm:inline-flex"
    >
      <span aria-hidden="true" className={`h-2 w-2 rounded-full ${connected ? "bg-green-400" : "bg-gray-400"}`} />
      {connected ? "Live" : "Reconnecting..."}
    </span>
  );
}