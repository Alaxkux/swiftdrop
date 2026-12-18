// File: client/src/pages/PublicTracking.jsx
// PUBLIC tracking: anyone with a tracking number can look it up, no login needed.
// It only shows what the server's public view allows: status, cities and the timeline.

import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import ErrorNotice from "../components/ErrorNotice.jsx";
import Skeleton from "../components/Skeleton.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import Timeline from "../components/Timeline.jsx";
import { useApiData } from "../hooks/useApiData.js";
import { formatDateTime } from "../lib/format.js";
import { stillMoving } from "../lib/status.js";

// The result for one tracking number
function TrackingResult({ trackingNumber }) {
  // auth: false because this is a public lookup, so we don't send the login token
  const { data, error, loading, reload } = useApiData(`/track/${encodeURIComponent(trackingNumber)}`, {
    auth: false,
    pollMs: 30000,
    shouldPoll: stillMoving
  });

  if (loading) return <Skeleton count={2} className="h-32" />;

  if (error?.status === 404) {
    return (
      <ErrorNotice message="We couldn't find that tracking number. Please check it and try again." />
    );
  }

  // Includes the "too many requests" message from the server's rate limiter
  if (error) return <ErrorNotice message={error.message} onRetry={reload} />;

  const tracking = data.tracking;

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
        <p className="font-mono text-sm font-semibold">{tracking.trackingNumber}</p>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <StatusBadge status={tracking.status} />
          <p className="text-sm text-ink">
            {tracking.from} → {tracking.to}
          </p>
        </div>
        <p className="mt-2 text-xs text-muted">Last updated {formatDateTime(tracking.lastUpdated)}</p>
      </div>

      <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-sm font-semibold">Progress</h2>
        <Timeline steps={tracking.timeline} />
      </div>

      <p className="text-xs text-muted">
        For privacy, names, phone numbers and street addresses are not shown on this page.
      </p>
    </div>
  );
}

export default function PublicTracking() {
  const { trackingNumber } = useParams(); // undefined on /track, set on /track/SD-...
  const navigate = useNavigate();
  const [input, setInput] = useState(trackingNumber ?? "");

  function handleSubmit(event) {
    event.preventDefault();

    const cleaned = input.trim().toUpperCase();
    if (!cleaned) return;

    // encodeURIComponent: whatever someone types can never change the route
    navigate(`/track/${encodeURIComponent(cleaned)}`);
  }

  return (
    <main className="mx-auto max-w-xl px-4 py-10">
      <div className="mb-6 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-navy">
          Swift<span className="text-brand">Drop</span>
        </Link>
        <Link to="/login" className="text-sm font-medium text-brand hover:underline">
          Log in
        </Link>
      </div>

      <h1 className="text-xl font-semibold">Track a package</h1>
      <p className="mt-1 text-sm text-muted">Enter your tracking number to see where your delivery is.</p>

      <form onSubmit={handleSubmit} className="mt-5 flex gap-2">
        <label htmlFor="tracking-number" className="sr-only">
          Tracking number
        </label>
        <input
          id="tracking-number"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="SD-20261216-ABC123"
          autoComplete="off"
          className="w-full rounded-lg border border-line bg-white px-3 py-2 font-mono text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/40"
        />
        <button
          type="submit"
          className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          Track
        </button>
      </form>

      <div className="mt-6">{trackingNumber && <TrackingResult trackingNumber={trackingNumber} />}</div>
    </main>
  );
}