// File: client/src/components/admin/CandidatesCard.jsx
// For a delivery waiting on a rider: who could take it (ranked), and why everyone else was left out.

import { useState } from "react";
import Button from "../Button.jsx";
import Card from "../Card.jsx";
import EmptyState from "../EmptyState.jsx";
import ErrorNotice from "../ErrorNotice.jsx";
import Skeleton from "../Skeleton.jsx";
import { useApiData } from "../../hooks/useApiData.js";
import { api } from "../../lib/api.js";
import { describeReason } from "../../lib/matching.js";

export default function CandidatesCard({ deliveryId, onChanged }) {
  const { data, error, loading, reload } = useApiData(`/admin/deliveries/${deliveryId}/candidates`);

  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");

  // Offers the delivery to one rider, or to the best candidate when no riderId is given
  async function offer(riderId) {
    setBusy(true);
    setActionError("");

    try {
      await api(`/admin/deliveries/${deliveryId}/assign`, {
        method: "POST",
        body: riderId ? { riderId } : {}
      });
      onChanged("Offer sent to the rider.");
    } catch (err) {
      setActionError(err.message);
      setBusy(false);
      onChanged(); // refresh, in case the delivery changed meanwhile
    }
  }

  return (
    <Card title="Riders for this delivery">
      {loading && <Skeleton count={2} className="h-14" />}

      {/* 409 and 422 are explanations ("pickup has no coordinates"), not crashes */}
      {error && (error.status === 409 || error.status === 422) && (
        <p className="text-sm text-muted">{error.message}</p>
      )}
      {error && error.status !== 409 && error.status !== 422 && (
        <ErrorNotice message={error.message} onRetry={reload} />
      )}

      {data && data.candidates.length === 0 && (
        <EmptyState
          icon="🛵"
          title="No eligible rider right now"
          text="Check the reasons below. A rider may just need to go online or share their location."
        />
      )}

      {data && data.candidates.length > 0 && (
        <>
          <Button fullWidth disabled={busy} onClick={() => offer()}>
            Offer to the best rider
          </Button>

          <ul className="mt-3 divide-y divide-line">
            {data.candidates.map((candidate) => (
              <li key={candidate.riderId} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <p className="text-sm font-medium text-ink">
                    #{candidate.rank} {candidate.name}
                  </p>
                  <p className="text-xs text-muted">
                    {candidate.vehicleType?.toLowerCase()} · {candidate.distanceKm} km away · location{" "}
                    {Math.round(candidate.locationAgeMinutes)} min old
                  </p>
                </div>
                <Button size="sm" variant="secondary" disabled={busy} onClick={() => offer(candidate.riderId)}>
                  Offer
                </Button>
              </li>
            ))}
          </ul>
        </>
      )}

      {actionError && (
        <div className="mt-3">
          <ErrorNotice message={actionError} />
        </div>
      )}

      {/* Everyone who was left out, and why */}
      {data && data.excluded.length > 0 && (
        <details className="mt-4 rounded-lg border border-line bg-surface p-3 text-sm">
          <summary className="cursor-pointer font-medium text-ink">
            {data.excluded.length} rider{data.excluded.length === 1 ? "" : "s"} not eligible
          </summary>
          <ul className="mt-3 space-y-2">
            {data.excluded.map((rider) => (
              <li key={rider.riderId}>
                <p className="font-medium text-ink">{rider.name}</p>
                <p className="text-xs text-muted">{rider.reasons.map(describeReason).join(" · ")}</p>
              </li>
            ))}
          </ul>
        </details>
      )}
    </Card>
  );
}