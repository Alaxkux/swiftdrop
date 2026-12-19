// File: client/src/pages/rider/RiderProfile.jsx
// The rider's profile: phone and vehicle details, plus a checklist of what's needed to go online.

import { useState } from "react";
import Button from "../../components/Button.jsx";
import Card from "../../components/Card.jsx";
import ErrorNotice from "../../components/ErrorNotice.jsx";
import FormField from "../../components/FormField.jsx";
import PageHeader from "../../components/PageHeader.jsx";
import Skeleton from "../../components/Skeleton.jsx";
import { useApiData } from "../../hooks/useApiData.js";
import { api } from "../../lib/api.js";
import { toFieldErrors } from "../../lib/forms.js";

const VEHICLE_OPTIONS = [
  { value: "BICYCLE", label: "Bicycle" },
  { value: "MOTORCYCLE", label: "Motorcycle" },
  { value: "CAR", label: "Car" },
  { value: "VAN", label: "Van" },
  { value: "TRUCK", label: "Truck" }
];

// Starts the form with whatever the rider has already saved
function formFromProfile(profile) {
  return {
    phone: profile.phone ?? "",
    vehicleType: profile.vehicleType ?? "",
    vehicleNumber: profile.vehicleNumber ?? ""
  };
}

// The form itself. It gets the loaded profile as a prop so it can start with the saved values.
function ProfileForm({ profile, onSaved }) {
  const [form, setForm] = useState(() => formFromProfile(profile));
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [saved, setSaved] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (event) => {
    setSaved(false);
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setFieldErrors({});
    setSaved(false);

    // Only send fields that have something in them
    const body = {};
    if (form.phone.trim()) body.phone = form.phone;
    if (form.vehicleType) body.vehicleType = form.vehicleType;
    if (form.vehicleNumber.trim()) body.vehicleNumber = form.vehicleNumber;

    if (Object.keys(body).length === 0) {
      setError("Fill in at least one field.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await api("/rider/profile", { method: "PATCH", body });

      // Show what the server saved (for example, the vehicle number comes back in capitals)
      setForm(formFromProfile(response.data.profile));
      setSaved(true);
      onSaved();
    } catch (err) {
      setFieldErrors(toFieldErrors(err.errors));
      setError(err.status === 422 ? "Please fix the highlighted fields." : err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card title="Contact and vehicle">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <ErrorNotice message={error} />}
        {saved && (
          <div role="status" className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
            Profile saved.
          </div>
        )}

        <FormField
          label="Phone number"
          type="tel"
          name="phone"
          autoComplete="tel"
          value={form.phone}
          onChange={update("phone")}
          error={fieldErrors.phone}
        />

        <FormField label="Vehicle type" as="select" name="vehicleType" value={form.vehicleType} onChange={update("vehicleType")} error={fieldErrors.vehicleType}>
          <option value="">Select a vehicle...</option>
          {VEHICLE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </FormField>

        <FormField
          label="Vehicle number"
          name="vehicleNumber"
          autoComplete="off"
          value={form.vehicleNumber}
          onChange={update("vehicleNumber")}
          error={fieldErrors.vehicleNumber}
          hint="Saved in capital letters, for example LAG 123 AB"
        />

        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : "Save profile"}
        </Button>
      </form>
    </Card>
  );
}

// One line of the checklist
function CheckItem({ done, label }) {
  return (
    <li className="flex items-center gap-2 text-sm">
      <span aria-hidden="true">{done ? "✅" : "⬜"}</span>
      <span className={done ? "text-ink" : "text-muted"}>{label}</span>
      <span className="sr-only">{done ? "(done)" : "(still needed)"}</span>
    </li>
  );
}

export default function RiderProfile() {
  const { data, error, loading, reload, refresh } = useApiData("/rider/profile");

  return (
    <>
      <PageHeader
        title="My profile"
        subtitle="Your details help SwiftDrop match you with the right deliveries"
        back={{ to: "/rider", label: "Dashboard" }}
      />

      {loading && <Skeleton count={2} className="h-40" />}

      {error && <ErrorNotice message={error.message} onRetry={reload} />}

      {data && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <ProfileForm profile={data.profile} onSaved={refresh} />
          </div>

          <Card title="Ready to go online?">
            <ul className="space-y-2">
              <CheckItem done={Boolean(data.profile.phone)} label="Phone number" />
              <CheckItem done={Boolean(data.profile.vehicleType)} label="Vehicle type" />
              <CheckItem done={Boolean(data.profile.vehicleNumber)} label="Vehicle number" />
            </ul>
            <p className="mt-4 text-xs text-muted">
              {data.profile.phone && data.profile.vehicleType && data.profile.vehicleNumber
                ? "You're all set. Go to the dashboard and switch to online."
                : "Complete all three to switch to online."}
            </p>
          </Card>
        </div>
      )}
    </>
  );
}