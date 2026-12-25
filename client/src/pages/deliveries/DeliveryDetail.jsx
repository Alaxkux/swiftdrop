
// File: client/src/pages/deliveries/DeliveryDetail.jsx
// One delivery, with live tracking. Updates arrive instantly through the live connection,
// and a slow timer is only a safety net. Shared by the customer and business portals.

import { useParams } from "react-router";
import PaymentCard from "../../components/PaymentCard.jsx";
import Card from "../../components/Card.jsx";
import CopyButton from "../../components/CopyButton.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import ErrorNotice from "../../components/ErrorNotice.jsx";
import LiveMap from "../../components/LiveMap.jsx";
import PageHeader from "../../components/PageHeader.jsx";
import Skeleton from "../../components/Skeleton.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import Timeline from "../../components/Timeline.jsx";
import { useApiData } from "../../hooks/useApiData.js";
import { useAuth } from "../../hooks/useAuth.js";
import { formatDateTime } from "../../lib/format.js";
import { homeFor } from "../../lib/roles.js";
import { stillMoving } from "../../lib/status.js";

const POLL_MS = 15000;

// The map card appears from the moment a rider is assigned.
// LiveMap handles when the actual rider location becomes available.
const MAP_STATUSES = ["ACCEPTED", "PICKED_UP", "IN_TRANSIT"];

// Format an address into a readable string.
const formatAddress = (place) =>
  place
    ? `${place.address}, ${place.city}, ${place.state}`
    : "";

export default function DeliveryDetail() {
  const { user } = useAuth();
  const base = homeFor(user.role);
  const { id } = useParams();

  // Updates arrive through the live connection.
  // Polling remains as a fallback.
  const { data, error, loading, reload } = useApiData(
    `/deliveries/${encodeURIComponent(id)}/tracking`,
    {
      pollMs: POLL_MS,
      shouldPoll: stillMoving
    }
  );

  const back = {
    to: base,
    label: "All deliveries"
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl">
        <PageHeader title="Delivery" back={back} />
        <Skeleton count={2} className="h-32" />
      </div>
    );
  }

  // The server answers 404 for a delivery that doesn't exist
  // or isn't accessible to the current user.
  if (error?.status === 404) {
    return (
      <div className="mx-auto max-w-3xl">
        <PageHeader title="Delivery" back={back} />
        <Card>
          <EmptyState
            icon="🔍"
            title="Delivery not found"
            text="It may not exist, or it may belong to someone else."
          />
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl">
        <PageHeader title="Delivery" back={back} />
        <ErrorNotice
          message={error.message}
          onRetry={reload}
        />
      </div>
    );
  }

  const tracking = data.tracking;

  const publicLink =
    `${window.location.origin}/track/${encodeURIComponent(
      tracking.trackingNumber
    )}`;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader
        back={back}
        title={
          <span className="font-mono">
            {tracking.trackingNumber}
          </span>
        }
        subtitle="Tracking number"
        actions={
          <>
            <CopyButton
              text={tracking.trackingNumber}
              label="Copy number"
            />
            <CopyButton
              text={publicLink}
              label="Copy tracking link"
            />
          </>
        }
      />

      {/* Where it stands */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <StatusBadge status={tracking.status} />

          <p className="text-sm text-ink">
            {tracking.from} → {tracking.to}
          </p>
        </div>

        <p className="mt-2 text-xs text-muted">
          Last updated {formatDateTime(tracking.lastUpdated)}
          {stillMoving(data) &&
            " · this page updates automatically"}
        </p>
      </Card>

      {/* Payment information */}
      <PaymentCard deliveryId={id} />

      {/* Where the rider is */}
      {/* The server decides what location information may be shown and when. */}
      {MAP_STATUSES.includes(tracking.status) && (
        <LiveMap
          path={`/deliveries/${encodeURIComponent(id)}/rider-location`}
          deliveryId={id}
        />
      )}

      {/* The journey so far */}
      <Card title="Progress">
        <Timeline steps={tracking.timeline} />
      </Card>

      {/* The details only the owner may see */}
      <Card title="Details">
        <dl className="space-y-3 text-sm">
          <div>
            <dt className="text-xs text-muted">
              Recipient
            </dt>
            <dd>{tracking.recipientName}</dd>
          </div>

          <div>
            <dt className="text-xs text-muted">
              Pickup
            </dt>
            <dd>{formatAddress(tracking.pickup)}</dd>
          </div>

          <div>
            <dt className="text-xs text-muted">
              Destination
            </dt>
            <dd>{formatAddress(tracking.destination)}</dd>
          </div>
        </dl>
      </Card>
    </div>
  );
}
