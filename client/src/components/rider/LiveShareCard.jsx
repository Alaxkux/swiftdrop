// File: client/src/components/rider/LiveShareCard.jsx
// The rider's consent switch for live location. It's OFF by default, and the dashboard
// re-creates this card for each new delivery, so every delivery needs a fresh "yes".

import { useState } from "react";
import Card from "../Card.jsx";
import ErrorNotice from "../ErrorNotice.jsx";
import Toggle from "../Toggle.jsx";
import { useShareLocation } from "../../hooks/useShareLocation.js";

const STATUS_TEXT = {
  off: "Not sharing.",
  waiting: "Finding your location...",
  sharing: "Sharing. Your customer sees you on a map once you've picked up the package."
};

export default function LiveShareCard() {
  const [enabled, setEnabled] = useState(false);
  const { status, error } = useShareLocation(enabled);

  return (
    <Card title="Live location">
      <Toggle
        label="Share my live location"
        description="Only for this delivery, and only visible to the customer after pickup"
        checked={enabled}
        onChange={setEnabled}
      />

      <p className="mt-3 text-xs text-muted">{STATUS_TEXT[status]}</p>

      {status === "error" && (
        <div className="mt-3">
          <ErrorNotice message={error} />
        </div>
      )}

      <p className="mt-3 text-xs text-muted">
        Keep this page open while you ride. Phones pause pages that are in the background.
      </p>
    </Card>
  );
}