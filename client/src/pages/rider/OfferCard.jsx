// File: client/src/components/rider/OfferCard.jsx
// One delivery offer with a countdown. The rider can accept or decline.
// The recipient's name and phone are hidden until the offer is accepted (the server enforces that).

import { useEffect, useState } from "react";
import Button from "../Button.jsx";
import ErrorNotice from "../ErrorNotice.jsx";
import { api } from "../../lib/api.js";
import { useCountdown } from "../../hooks/useCountdown.js";
import { formatCountdown } from "../../lib/format.js";
import { SIZE_LABELS } from "../../lib/status.js";

export default function OfferCard({ assignment, onAnswered, onExpired }) {
  const secondsLeft = useCountdown(assignment.expiresAt);
  const expired = secondsLeft === 0;

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const { delivery } = assignment;
  const pickup = delivery.locations.find((place) => place.type === "PICKUP");
  const destination = delivery.locations.find((place) => place.type === "DESTINATION");

  // When the countdown reaches zero, ask the dashboard to refresh. The server will have closed the offer.
  useEffect(() => {
    if (expired) onExpired();
  }, [expired, onExpired]);

  async function answer(action) {
    setBusy(true);
    setError("");

    try {
      await api(`/assignments/${assignment.id}/respond`, { method: "POST", body: { action } });
      onAnswered(action === "ACCEPT" ? "Delivery accepted. Head to the pickup address." : "Offer declined.");
    } catch (err) {
      // For example "This offer has expired". Refresh so the card disappears if it's no longer valid.
      setError(err.message);
      setBusy(false);
      onExpired();
    }
  }

  return (
    <div className="rounded-xl border border-line p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-ink">New delivery offer</p>

        {secondsLeft !== null && (
          <p
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums ${
              secondsLeft <= 30 ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-800"
            }`}
          >
            {expired ? "Expired" : `Respond in ${formatCountdown(secondsLeft)}`}
          </p>
        )}
      </div>

      <p className="mt-1 text-xs text-muted">
        {SIZE_LABELS[delivery.packageSize] ?? delivery.packageSize} package
        {delivery.packageDescription ? ` · ${delivery.packageDescription}` : ""}
      </p>

      <dl className="mt-3 space-y-2 text-sm">
        <div>
          <dt className="text-xs text-muted">Pickup</dt>
          <dd>
            {pickup?.address}, {pickup?.city}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Destination</dt>
          <dd>
            {destination?.address}, {destination?.city}
          </dd>
        </div>
      </dl>

      {error && (
        <div className="mt-3">
          <ErrorNotice message={error} />
        </div>
      )}

      <div className="mt-4 flex gap-2">
        <Button variant="success" onClick={() => answer("ACCEPT")} disabled={busy || expired}>
          Accept
        </Button>
        <Button variant="secondary" onClick={() => answer("REJECT")} disabled={busy || expired}>
          Decline
        </Button>
      </div>
    </div>
  );
}