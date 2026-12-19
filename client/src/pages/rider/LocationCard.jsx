// File: client/src/components/rider/LocationCard.jsx
// Lets the rider share where they are. Locations go stale after a few minutes on purpose,
// so the matching engine only offers jobs to riders who are really nearby.

import { useState } from "react";
import Button from "../Button.jsx";
import Card from "../Card.jsx";
import ErrorNotice from "../ErrorNotice.jsx";
import FormField from "../FormField.jsx";
import { api } from "../../lib/api.js";
import { timeAgo } from "../../lib/format.js";
import { describeLocationError, getBrowserPosition, LOCATION_FRESH_MINUTES } from "../../lib/geo.js";

export default function LocationCard({ profile, onChanged }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [manual, setManual] = useState({ latitude: "", longitude: "" });

  const shared = Boolean(profile.lastLocationAt);
  const ageMinutes = shared ? (Date.now() - new Date(profile.lastLocationAt).getTime()) / 60000 : null;
  const stale = shared && ageMinutes > LOCATION_FRESH_MINUTES;

  // Sends a position to the server
  async function postLocation(latitude, longitude) {
    await api("/rider/location", { method: "POST", body: { latitude, longitude } });
    onChanged("Location shared.");
  }

  // The normal way: ask the browser for the rider's real position
  async function shareMine() {
    setBusy(true);
    setError("");

    try {
      const position = await getBrowserPosition();
      await postLocation(position.coords.latitude, position.coords.longitude);
    } catch (err) {
      setError(describeLocationError(err));
    } finally {
      setBusy(false);
    }
  }

  // The testing way: type coordinates by hand
  async function shareManual(event) {
    event.preventDefault();
    setError("");

    const latitudeText = manual.latitude.trim();
    const longitudeText = manual.longitude.trim();

    // Number("") is 0, so we check for empty text first
    if (!latitudeText || !longitudeText || !Number.isFinite(Number(latitudeText)) || !Number.isFinite(Number(longitudeText))) {
      setError("Enter both latitude and longitude as numbers.");
      return;
    }

    setBusy(true);

    try {
      await postLocation(Number(latitudeText), Number(longitudeText));
    } catch (err) {
      setError(describeLocationError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card title="My location">
      <p className={`text-sm font-medium ${!shared ? "text-muted" : stale ? "text-amber-700" : "text-green-700"}`}>
        {!shared ? "Not shared yet" : `Last shared ${timeAgo(profile.lastLocationAt)}`}
      </p>
      <p className="mt-1 text-xs text-muted">
        {stale
          ? "Your location is out of date, so you won't be offered jobs until you share it again."
          : `Locations expire after ${LOCATION_FRESH_MINUTES} minutes. Riders with an out-of-date location aren't offered jobs.`}
      </p>

      <div className="mt-4">
        <Button fullWidth onClick={shareMine} disabled={busy}>
          {busy ? "Sharing..." : "Share my location"}
        </Button>
      </div>

      {error && (
        <div className="mt-3">
          <ErrorNotice message={error} />
        </div>
      )}

      {/* For testing, or when the browser can't find you */}
      <details className="mt-4 rounded-lg border border-line bg-surface p-3 text-sm">
        <summary className="cursor-pointer font-medium text-ink">Enter coordinates by hand</summary>
        <form onSubmit={shareManual} className="mt-3 space-y-3">
          <FormField
            label="Latitude"
            inputMode="decimal"
            value={manual.latitude}
            onChange={(event) => setManual((current) => ({ ...current, latitude: event.target.value }))}
          />
          <FormField
            label="Longitude"
            inputMode="decimal"
            value={manual.longitude}
            onChange={(event) => setManual((current) => ({ ...current, longitude: event.target.value }))}
          />
          <Button type="submit" variant="secondary" size="sm" disabled={busy}>
            Share these coordinates
          </Button>
        </form>
      </details>

      <p className="mt-4 text-xs text-muted">
        Your location is only shared when you press the button. Customers never see it.
      </p>
    </Card>
  );
}