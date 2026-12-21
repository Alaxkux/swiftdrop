// File: client/src/components/admin/ActionsCard.jsx
// The actions an admin can take on a delivery. Only the ones the current status allows are shown.
// This mirrors the server's rules for convenience. The SERVER still checks every move.

import { useState } from "react";
import Button from "../Button.jsx";
import Card from "../Card.jsx";
import ErrorNotice from "../ErrorNotice.jsx";
import FormField from "../FormField.jsx";
import { api } from "../../lib/api.js";

// Each action: which statuses allow it, which endpoint it calls, and whether a reason is required
const ACTIONS = [
  {
    key: "cancel",
    label: "Cancel delivery",
    variant: "danger",
    statuses: ["PENDING", "ASSIGNED", "ACCEPTED"],
    method: "PATCH",
    path: "cancel",
    reason: "required",
    prompt: "Why is this delivery being cancelled?",
    done: "Delivery cancelled."
  },
  {
    key: "reassign",
    label: "Find another rider",
    variant: "primary",
    statuses: ["ASSIGNED", "ACCEPTED"],
    method: "POST",
    path: "reassign",
    reason: "required",
    prompt: "Why is the current rider being replaced?",
    done: "Delivery reassigned."
  },
  {
    key: "release",
    label: "Release to queue",
    variant: "secondary",
    statuses: ["ASSIGNED", "ACCEPTED"],
    method: "POST",
    path: "release",
    reason: "required",
    prompt: "Why is the rider being taken off this delivery?",
    done: "Delivery released back to the queue."
  },
  {
    key: "return",
    label: "Mark as returned",
    variant: "secondary",
    statuses: ["FAILED"],
    method: "PATCH",
    path: "return",
    reason: "optional",
    prompt: "Add a note (optional)",
    done: "Delivery marked as returned."
  }
];

// What to say when no action is available
function explainNoActions(status) {
  if (status === "PICKED_UP" || status === "IN_TRANSIT") {
    return "The package is with the rider, so it can't be cancelled or reassigned.";
  }
  if (status === "PENDING") return "Use the rider list below to offer this delivery to someone.";
  return "This delivery is finished, so no further actions are available.";
}

export default function ActionsCard({ delivery, onChanged }) {
  const available = ACTIONS.filter((action) => action.statuses.includes(delivery.status));

  const [activeKey, setActiveKey] = useState(null); // which action's form is open
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const active = available.find((action) => action.key === activeKey);

  function open(key) {
    setActiveKey(key);
    setText("");
    setError("");
  }

  async function submit(event) {
    event.preventDefault();
    if (!active) return;

    setBusy(true);
    setError("");

    // Required reasons go in "reason". The optional return note goes in "note" (or is left out).
    const body = {};
    if (active.reason === "required") body.reason = text;
    else if (text.trim()) body.note = text;

    try {
      await api(`/admin/deliveries/${delivery.id}/${active.path}`, { method: active.method, body });
      setActiveKey(null);
      setText("");
      onChanged(active.done);
    } catch (err) {
      setError(err.message);
      onChanged(); // refresh anyway: the delivery may have changed (for example, someone else acted first)
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card title="Actions">
      {available.length === 0 && <p className="text-sm text-muted">{explainNoActions(delivery.status)}</p>}

      {/* The buttons, shown while no form is open */}
      {available.length > 0 && !active && (
        <div className="flex flex-wrap gap-2">
          {available.map((action) => (
            <Button key={action.key} variant={action.variant} size="sm" onClick={() => open(action.key)}>
              {action.label}
            </Button>
          ))}
        </div>
      )}

      {/* The form for the chosen action */}
      {active && (
        <form onSubmit={submit} className="space-y-3">
          <FormField
            label={active.prompt}
            as="textarea"
            rows={3}
            value={text}
            onChange={(event) => setText(event.target.value)}
            hint="Saved in the delivery's internal history. Customers don't see it."
          />

          {error && <ErrorNotice message={error} />}

          <div className="flex gap-2">
            <Button type="submit" variant={active.variant} size="sm" disabled={busy}>
              {busy ? "Working..." : active.label}
            </Button>
            <Button variant="secondary" size="sm" disabled={busy} onClick={() => setActiveKey(null)}>
              Back
            </Button>
          </div>
        </form>
      )}

      {/* An error from an action whose form has already closed */}
      {!active && error && (
        <div className="mt-3">
          <ErrorNotice message={error} />
        </div>
      )}
    </Card>
  );
}