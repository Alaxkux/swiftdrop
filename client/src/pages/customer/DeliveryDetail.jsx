// File: client/src/pages/customer/DeliveryDetail.jsx
// One delivery, with live-ish tracking. The page re-checks every 15 seconds until the delivery is finished.

import { Link, useParams } from "react-router";
import CopyButton from "../../components/CopyButton.jsx";
import ErrorNotice from "../../components/ErrorNotice.jsx";
import Skeleton from "../../components/Skeleton.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import Timeline from "../../components/Timeline.jsx";
import { useApiData } from "../../hooks/useApiData.js";
import { formatDateTime } from "../../lib/format.js";
import { stillMoving } from "../../lib/status.js";

const POLL_MS = 15000;

// "12 Allen Avenue, Ikeja, Lagos"
const formatAddress = (place) => (place ? `${place.address}, ${place.city}, ${place.state}` : "");

export default function DeliveryDetail() {
  const { id } = useParams();

  // encodeURIComponent makes sure odd characters in the address can never change the route
  const { data, error, loading, reload } = useApiData(`/deliveries/${encodeURIComponent(id)}/tracking`, {
    pollMs: POLL_MS,
    shouldPoll: stillMoving
  });

  const backLink = (
    <Link to="/customer" className="text-sm font-medium text-brand hover:underline">
      ← My deliveries
    </Link>
  );

  if (loading) {
    return (
      <section>
        {backLink}
        <div className="mt-4">
          <Skeleton count={2} className="h-32" />
        </div>
      </section>
    );
  }

  // The server answers 404 for a delivery that doesn't exist OR isn't yours
  if (error?.status === 404) {
    return (
      <section>
        {backLink}
        <div className="mt-4 rounded-2xl border border-line bg-white p-8 text-center">
          <p className="font-medium text-ink">Delivery not found</p>
          <p className="mt-1 text-sm text-muted">It may not exist, or it may belong to someone else.</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section>
        {backLink}
        <div className="mt-4">
          <ErrorNotice message={error.message} onRetry={reload} />
        </div>
      </section>
    );
  }

  const tracking = data.tracking;
  const publicLink = `${window.location.origin}/track/${encodeURIComponent(tracking.trackingNumber)}`;

  return (
    <section className="mx-auto max-w-3xl">
      {backLink}

      <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs text-muted">Tracking number</p>
          <h1 className="font-mono text-xl font-semibold">{tracking.trackingNumber}</h1>
        </div>
        <div className="flex gap-2">
          <CopyButton text={tracking.trackingNumber} label="Copy number" />
          <CopyButton text={publicLink} label="Copy tracking link" />
        </div>
      </div>

      {/* Where it stands */}
      <div className="mt-5 rounded-2xl border border-line bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <StatusBadge status={tracking.status} />
          <p className="text-sm text-ink">
            {tracking.from} → {tracking.to}
          </p>
        </div>
        <p className="mt-2 text-xs text-muted">
          Last updated {formatDateTime(tracking.lastUpdated)}
          {stillMoving(data) && " · this page updates automatically"}
        </p>
      </div>

      {/* The journey so far */}
      <div className="mt-5 rounded-2xl border border-line bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-sm font-semibold">Progress</h2>
        <Timeline steps={tracking.timeline} />
      </div>

      {/* The details only the owner may see */}
      <div className="mt-5 rounded-2xl border border-line bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold">Details</h2>
        <dl className="space-y-3 text-sm">
          <div>
            <dt className="text-xs text-muted">Recipient</dt>
            <dd>{tracking.recipientName}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Pickup</dt>
            <dd>{formatAddress(tracking.pickup)}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Destination</dt>
            <dd>{formatAddress(tracking.destination)}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}