// File: client/src/pages/deliveries/CreateDelivery.jsx
// The "New delivery" form. It sends the same body you tested in Postman on Day 13.
// Shared by the customer and business portals.

import { useState } from "react";
import { useNavigate } from "react-router";
import Button from "../../components/Button.jsx";
import Card from "../../components/Card.jsx";
import ErrorNotice from "../../components/ErrorNotice.jsx";
import FormField from "../../components/FormField.jsx";
import PageHeader from "../../components/PageHeader.jsx";
import { useAuth } from "../../hooks/useAuth.js";
import { api } from "../../lib/api.js";
import { toFieldErrors } from "../../lib/forms.js";
import { homeFor } from "../../lib/roles.js";

// The package sizes the server understands
const SIZE_OPTIONS = [
  { value: "SMALL", label: "Small (documents, small box)" },
  { value: "MEDIUM", label: "Medium (shoebox, small bag)" },
  { value: "LARGE", label: "Large (suitcase, big box)" },
  { value: "EXTRA_LARGE", label: "Extra large (furniture, appliances)" }
];

// What the form looks like when it opens
const INITIAL_FORM = {
  recipientName: "",
  recipientPhone: "",
  packageSize: "SMALL",
  packageDescription: "",
  pickupAddress: "",
  pickupCity: "",
  pickupState: "Lagos",
  destinationAddress: "",
  destinationCity: "",
  destinationState: "Lagos",
  pickupLatitude: "",
  pickupLongitude: ""
};

// A titled group of fields (a Card that is a <fieldset>, so screen readers announce the group name)
function Section({ title, children }) {
  return (
    <Card as="fieldset">
      <legend className="px-2 text-sm font-semibold text-ink">{title}</legend>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </Card>
  );
}

export default function CreateDelivery() {
  const { user } = useAuth();
  const base = homeFor(user.role); // "/customer" or "/business"
  const navigate = useNavigate();

  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // One change handler per field
  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  // Everything a field needs: its name, value, change handler and error message.
  // errorKey is the name the SERVER uses for that field (nested ones look like "pickup.address").
  const bind = (field, errorKey = field) => ({
    name: field,
    value: form[field],
    onChange: update(field),
    error: fieldErrors[errorKey]
  });

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setFieldErrors({});

    const pickup = { address: form.pickupAddress, city: form.pickupCity, state: form.pickupState };

    // Optional pickup coordinates (used for rider matching until maps arrive)
    const latitudeText = form.pickupLatitude.trim();
    const longitudeText = form.pickupLongitude.trim();

    if (latitudeText || longitudeText) {
      // Careful: Number("") is 0! So we only convert text that is NOT empty.
      const latitude = latitudeText ? Number(latitudeText) : NaN;
      const longitude = longitudeText ? Number(longitudeText) : NaN;

      if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
        setFieldErrors({ "pickup.latitude": "Enter both latitude and longitude as numbers, or leave both empty" });
        return;
      }

      pickup.latitude = latitude;
      pickup.longitude = longitude;
    }

    const body = {
      recipientName: form.recipientName,
      recipientPhone: form.recipientPhone,
      packageSize: form.packageSize,
      pickup,
      destination: {
        address: form.destinationAddress,
        city: form.destinationCity,
        state: form.destinationState
      }
    };

    // The description is optional, so an empty one is left out
    if (form.packageDescription.trim()) body.packageDescription = form.packageDescription;

    setSubmitting(true);

    try {
      const response = await api("/deliveries", { method: "POST", body });

      // Show the new delivery straight away
      navigate(`${base}/deliveries/${response.data.delivery.id}`);
    } catch (err) {
      setFieldErrors(toFieldErrors(err.errors));
      setError(err.status === 422 ? "Please fix the highlighted fields." : err.message);
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="New delivery"
        subtitle="Tell us where it's going and we'll find a rider"
        back={{ to: base, label: "All deliveries" }}
      />

      <form onSubmit={handleSubmit} className="space-y-5">
        {error && <ErrorNotice message={error} />}

        <Section title="Recipient">
          <FormField label="Recipient name" autoComplete="off" {...bind("recipientName")} required />
          <FormField
            label="Recipient phone"
            type="tel"
            autoComplete="off"
            hint="Digits, spaces, dashes and an optional + at the start"
            {...bind("recipientPhone")}
            required
          />
        </Section>

        <Section title="Package">
          <FormField label="Size" as="select" {...bind("packageSize")}>
            {SIZE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </FormField>

          <FormField label="Description (optional)" as="textarea" rows={3} {...bind("packageDescription")} />
        </Section>

        <Section title="Pickup">
          <div className="sm:col-span-2">
            <FormField label="Address" {...bind("pickupAddress", "pickup.address")} required />
          </div>
          <FormField label="City" {...bind("pickupCity", "pickup.city")} required />
          <FormField label="State" {...bind("pickupState", "pickup.state")} required />

          {/* Tucked away: most people won't need it until maps arrive */}
          <div className="sm:col-span-2">
            <details className="rounded-lg border border-line bg-surface p-3 text-sm">
              <summary className="cursor-pointer font-medium text-ink">Pickup coordinates (optional)</summary>
              <p className="mt-2 text-xs text-muted">
                Rider matching needs coordinates. Until maps arrive, you can enter them by hand (for example 6.6018 and
                3.3515).
              </p>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <FormField label="Latitude" inputMode="decimal" {...bind("pickupLatitude", "pickup.latitude")} />
                <FormField label="Longitude" inputMode="decimal" {...bind("pickupLongitude", "pickup.longitude")} />
              </div>
            </details>
            {fieldErrors["pickup.latitude"] && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors["pickup.latitude"]}</p>
            )}
          </div>
        </Section>

        <Section title="Destination">
          <div className="sm:col-span-2">
            <FormField label="Address" {...bind("destinationAddress", "destination.address")} required />
          </div>
          <FormField label="City" {...bind("destinationCity", "destination.city")} required />
          <FormField label="State" {...bind("destinationState", "destination.state")} required />
        </Section>

        <Button type="submit" size="lg" fullWidth disabled={submitting}>
          {submitting ? "Creating delivery..." : "Create delivery"}
        </Button>
      </form>
    </div>
  );
}