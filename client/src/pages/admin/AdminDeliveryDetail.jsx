// File: client/src/pages/admin/AdminDeliveryDetail.jsx
// The full picture of one delivery for an admin: details, offers, the internal history and the actions.
// It re-checks every 10 seconds until the delivery is finished.

import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router";
import Card from "../../components/Card.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import ErrorNotice from "../../components/ErrorNotice.jsx";
import PageHeader from "../../components/PageHeader.jsx";
import Skeleton from "../../components/Skeleton.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import ActionsCard from "../../components/admin/ActionsCard.jsx";
import CandidatesCard from "../../components/admin/CandidatesCard.jsx";
import { useApiData } from "../../hooks/useApiData.js";
import { formatDateTime } from "../../lib/format.js";
import { FINISHED_STATUSES, SIZE_LABELS } from "../../lib/status.js";

const POLL_MS = 10000;

// Keep checking until the delivery is finished.
// It lives outside the component so its identity never changes between renders.
function stillActive(data) {
  return Boolean(data) && !FINISHED_STATUSES.includes(data.delivery.status);
}

// "12 Allen Avenue, Ikeja, Lagos"
const formatAddress = (place) => (place ? `${place.address}, ${place.city}, ${place.state}` : "-");

export default function AdminDeliveryDetail() {
  const { id } = useParams();

  const { data, error, loading, reload, refresh } = useApiData(`/admin/deliveries/${encodeURIComponent(id)}`, {
    pollMs: POLL_MS,
    shouldPoll: stillActive
  });

  // A short confirmation message after an action
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!notice) return;

    const timer = setTimeout(() => setNotice(""), 6000);
    return () => clearTimeout(timer);
  }, [notice]);

  // The action cards call this: show the message and quietly refresh
  const handleChanged = useCallback(
    (message) => {
      if (message) setNotice(message);
      refresh();
    },
    [refresh]
  );

  const back = { to: "/admin", label: "All deliveries" };

  if (loading) {
    return (
      <>
        <PageHeader title="Delivery" back={back} />
        <Skeleton count={3} className="h-32" />
      </>
    );
  }

  if (error?.status === 404) {
    return (
      <>
        <PageHeader title="Delivery" back={back} />
        <Card>
          <EmptyState icon="🔍" title="Delivery not found" text="It may have been removed, or the address is wrong." />
        </Card>
      </>
    );
  }

  if (error) {
    return (
      <>
        <PageHeader title="Delivery" back={back} />
        <ErrorNotice message={error.message} onRetry={reload} />
      </>
    );
  }

  const delivery = data.delivery;
  const pickup = delivery.locations.find((place) => place.type === "PICKUP");
  const destination = delivery.locations.find((place) => place.type === "DESTINATION");

  // A pickup without coordinates can't be matched to riders yet
  const needsCoordinates = pickup && (pickup.latitude === null || pickup.longitude === null);

  const owner = delivery.customer
    ? `${delivery.customer.user.name} (${delivery.customer.user.email})`
    : delivery.business
      ? `${delivery.business.businessName} (${delivery.business.user.email})`
      : "-";

  return (
    <>
      <PageHeader
        back={back}
        title={<span className="font-mono">{delivery.trackingNumber}</span>}
        subtitle={`Created ${formatDateTime(delivery.createdAt)}`}
        actions={<StatusBadge status={delivery.status} raw />}
      />

      {notice && (
        <div role="status" className="mb-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          {notice}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card title="Delivery">
            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-muted">Owner</dt>
                <dd>{owner}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Package</dt>
                <dd>
                  {SIZE_LABELS[delivery.packageSize] ?? delivery.packageSize}
                  {delivery.packageDescription ? ` · ${delivery.packageDescription}` : ""}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Recipient</dt>
                <dd>
                  {delivery.recipientName} · {delivery.recipientPhone}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Last updated</dt>
                <dd>{formatDateTime(delivery.updatedAt)}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-muted">Pickup</dt>
                <dd>
                  {formatAddress(pickup)}
                  {needsCoordinates && (
                    <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                      No coordinates, can't be matched yet
                    </span>
                  )}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-muted">Destination</dt>
                <dd>{formatAddress(destination)}</dd>
              </div>
            </dl>
          </Card>

          <Card title={`Rider offers (${delivery.assignments.length})`}>
            {delivery.assignments.length === 0 ? (
              <p className="text-sm text-muted">This delivery hasn't been offered to anyone yet.</p>
            ) : (
              <ul className="divide-y divide-line">
                {delivery.assignments.map((assignment) => (
                  <li key={assignment.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                    <div>
                      <p className="font-medium text-ink">{assignment.rider.user.name}</p>
                      <p className="text-xs text-muted">
                        {assignment.rider.vehicleType?.toLowerCase() ?? "no vehicle"} · offered{" "}
                        {formatDateTime(assignment.assignedAt)}
                        {assignment.respondedAt ? ` · answered ${formatDateTime(assignment.respondedAt)}` : ""}
                      </p>
                    </div>
                    <span className="rounded-full bg-surface px-2.5 py-0.5 text-xs font-medium capitalize text-ink">
                      {assignment.status.toLowerCase()}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="Internal history">
            <ol className="space-y-4">
              {delivery.statusHistory.map((entry, index) => (
                <li key={`${entry.status}-${entry.createdAt}-${index}`} className="flex flex-wrap items-start gap-3">
                  <StatusBadge status={entry.status} raw />
                  <div>
                    {/* Admins see the internal note. Customers never do. */}
                    <p className="text-sm text-ink">{entry.note ?? "No note"}</p>
                    <p className="text-xs text-muted">{formatDateTime(entry.createdAt)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </div>

        <div className="space-y-6">
          <ActionsCard delivery={delivery} onChanged={handleChanged} />

          {/* Only a delivery waiting for a rider needs the rider list */}
          {delivery.status === "PENDING" && <CandidatesCard deliveryId={delivery.id} onChanged={handleChanged} />}
        </div>
      </div>
    </>
  );
}