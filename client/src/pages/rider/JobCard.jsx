// File: client/src/components/rider/JobCard.jsx
// The delivery the rider has accepted, with the next button for its journey:
// picked up -> start trip -> delivered (or report a problem).
// The server checks every move against the allowed status arrows, so the buttons are just a convenience.

import { useState } from "react";
import Button from "../Button.jsx";
import ErrorNotice from "../ErrorNotice.jsx";
import FormField from "../FormField.jsx";
import StatusBadge from "../StatusBadge.jsx";
import { api } from "../../lib/api.js";
import { SIZE_LABELS } from "../../lib/status.js";

// What the main button does at each stage
const NEXT_STEP = {
  ACCEPTED: { status: "PICKED_UP", label: "Mark as picked up", done: "Marked as picked up." },
  PICKED_UP: { status: "IN_TRANSIT", label: "Start trip", done: "Trip started." },
  IN_TRANSIT: { status: "DELIVERED", label: "Mark as delivered", done: "Delivered. Great work! 🎉", confirm: true }
};

// A short instruction for each stage
const HINTS = {
  ACCEPTED: "Head to the pickup address and collect the package.",
  PICKED_UP: "You have the package. Start the trip when you set off.",
  IN_TRANSIT: "Deliver the package to the destination address."
};

// A link that opens an address in Google Maps (encodeURIComponent keeps odd characters from breaking the link)
function mapsLink(place) {
  const query = `${place.address}, ${place.city}, ${place.state}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

// One address with its "Open in Maps" link
function Place({ label, place }) {
  return (
    <div>
      <dt className="text-xs text-muted">{label}</dt>
      <dd>
        {place.address}, {place.city}, {place.state}{" "}
        <a
          href={mapsLink(place)}
          target="_blank"
          rel="noopener noreferrer"
          className="whitespace-nowrap text-xs font-medium text-brand hover:underline"
        >
          Open in Maps
        </a>
      </dd>
    </div>
  );
}

export default function JobCard({ assignment, onChanged }) {
  const { delivery } = assignment;
  const pickup = delivery.locations.find((place) => place.type === "PICKUP");
  const destination = delivery.locations.find((place) => place.type === "DESTINATION");
  const next = NEXT_STEP[delivery.status];

  // "idle" = normal buttons, "confirm" = asking "are you sure?", "report" = describing a problem
  const [mode, setMode] = useState("idle");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Sends the new status to the server
  async function send(status, message, noteText) {
    setBusy(true);
    setError("");

    const body = { status };
    if (noteText) body.note = noteText;

    try {
      await api(`/rider/deliveries/${delivery.id}/status`, { method: "PATCH", body });
      onChanged(message);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  // Only digits and + are kept, so the phone link can't contain anything odd
  const phoneLink = delivery.recipientPhone ? `tel:${delivery.recipientPhone.replace(/[^\d+]/g, "")}` : null;

  return (
    <div className="rounded-xl border border-line p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-sm font-semibold text-ink">{delivery.trackingNumber}</p>
        <StatusBadge status={delivery.status} />
      </div>

      <p className="mt-1 text-xs text-muted">
        {SIZE_LABELS[delivery.packageSize] ?? delivery.packageSize} package
        {delivery.packageDescription ? ` · ${delivery.packageDescription}` : ""}
      </p>
      {HINTS[delivery.status] && <p className="mt-2 text-sm text-ink">{HINTS[delivery.status]}</p>}

      <dl className="mt-3 space-y-3 text-sm">
        {pickup && <Place label="Pickup" place={pickup} />}
        {destination && <Place label="Destination" place={destination} />}
        <div>
          <dt className="text-xs text-muted">Recipient</dt>
          <dd>
            {delivery.recipientName}{" "}
            {phoneLink && (
              <a href={phoneLink} className="text-xs font-medium text-brand hover:underline">
                Call {delivery.recipientPhone}
              </a>
            )}
          </dd>
        </div>
      </dl>

      {error && (
        <div className="mt-3">
          <ErrorNotice message={error} />
        </div>
      )}

      {/* Normal buttons */}
      {mode === "idle" && next && (
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            variant={next.confirm ? "success" : "primary"}
            disabled={busy}
            onClick={() => (next.confirm ? setMode("confirm") : send(next.status, next.done))}
          >
            {next.label}
          </Button>

          {/* A rider can only report a problem once the package is in their hands */}
          {(delivery.status === "PICKED_UP" || delivery.status === "IN_TRANSIT") && (
            <Button variant="secondary" disabled={busy} onClick={() => setMode("report")}>
              Report a problem
            </Button>
          )}
        </div>
      )}

      {/* "Are you sure?" for the step that can't be undone */}
      {mode === "confirm" && next && (
        <div className="mt-4 rounded-lg bg-green-50 p-3">
          <p className="text-sm text-green-900">Mark this delivery as delivered? This can't be undone.</p>
          <div className="mt-3 flex gap-2">
            <Button variant="success" size="sm" disabled={busy} onClick={() => send(next.status, next.done)}>
              Yes, it's delivered
            </Button>
            <Button variant="secondary" size="sm" disabled={busy} onClick={() => setMode("idle")}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      {/* Reporting that the delivery failed */}
      {mode === "report" && (
        <div className="mt-4 rounded-lg bg-red-50 p-3">
          <FormField
            label="What went wrong?"
            as="textarea"
            rows={3}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            hint="For example: the recipient couldn't be reached. This note goes to SwiftDrop support, not the customer."
          />
          <div className="mt-3 flex gap-2">
            <Button
              variant="danger"
              size="sm"
              disabled={busy}
              onClick={() => send("FAILED", "Problem reported.", note.trim())}
            >
              Submit report
            </Button>
            <Button variant="secondary" size="sm" disabled={busy} onClick={() => setMode("idle")}>
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}