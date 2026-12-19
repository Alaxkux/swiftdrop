// File: client/src/pages/PublicTracking.jsx
// PUBLIC tracking: anyone with a tracking number can look it up, no login needed.
// It only shows what the server's public view allows: status, cities and the timeline.

import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import Button from "../components/Button.jsx";
import Card from "../components/Card.jsx";
import ErrorNotice from "../components/ErrorNotice.jsx";
import PageHeader from "../components/PageHeader.jsx";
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
    return <ErrorNotice message="We couldn't find that tracking number. Please check it and try again." />;
  }

  // Includes the "too many requests" message from the server's rate limiter
  if (error) return <ErrorNotice message={error.message} onRetry={reload} />;

  const tracking = data.tracking;

  return (
    <div className="space-y-5">
      <Card>
        <p className="font-mono text-sm font-semibold">{tracking.trackingNumber}</p>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <StatusBadge status={tracking.status} />
          <p className="text-sm text-ink">
            {tracking.from} → {tracking.to}
          </p>
        </div>
        <p className="mt-2 text-xs text-muted">Last updated {formatDateTime(tracking.lastUpdated)}</p>
      </Card>

      <Card title="Progress">
        <Timeline steps={tracking.timeline} />
      </Card>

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
    <div className="mx-auto max-w-xl">
      <PageHeader title="Track a package" subtitle="Enter your tracking number to see where your delivery is." />

      <Card>
        <form onSubmit={handleSubmit} className="flex gap-2">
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
          <Button type="submit">Track</Button>
        </form>
      </Card>

      <div className="mt-5">{trackingNumber && <TrackingResult trackingNumber={trackingNumber} />}</div>
    </div>
  );
}