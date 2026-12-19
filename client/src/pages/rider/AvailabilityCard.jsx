// File: client/src/components/rider/AvailabilityCard.jsx
// The rider's online/offline switch. A rider can't go online until their profile is complete.

import { useState } from "react";
import { Link } from "react-router";
import Card from "../Card.jsx";
import ErrorNotice from "../ErrorNotice.jsx";
import Toggle from "../Toggle.jsx";
import { api } from "../../lib/api.js";

export default function AvailabilityCard({ profile, onChanged }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const profileComplete = Boolean(profile.phone && profile.vehicleType && profile.vehicleNumber);

  async function change(goOnline) {
    setBusy(true);
    setError("");

    try {
      await api("/rider/availability", { method: "PATCH", body: { isAvailable: goOnline } });
      onChanged(goOnline ? "You're online. Offers will appear here." : "You're offline.");
    } catch (err) {
      // For example: "Complete your profile..." or "Finish or decline your current delivery..."
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card title="Availability">
      <Toggle
        label={profile.isAvailable ? "You're online" : "You're offline"}
        description="Only online riders are offered deliveries"
        checked={profile.isAvailable}
        // Going offline is always allowed to try. Going online needs a complete profile.
        disabled={busy || (!profile.isAvailable && !profileComplete)}
        onChange={change}
      />

      {!profileComplete && (
        <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
          Add your phone number and vehicle details in{" "}
          <Link to="/rider/profile" className="font-medium underline">
            My profile
          </Link>{" "}
          before going online.
        </p>
      )}

      {error && (
        <div className="mt-3">
          <ErrorNotice message={error} />
        </div>
      )}
    </Card>
  );
}