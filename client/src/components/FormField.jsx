// File: client/src/components/FormField.jsx
// One labelled input with an optional hint and error message.
// Any extra props (type, name, value, onChange, autoComplete...) are passed to the <input>.

import { useId } from "react";

export default function FormField({ label, error, hint, ...inputProps }) {
  // useId gives each field a unique id, so the label is properly connected to its input
  const id = useId();
  const messageId = `${id}-message`;

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-ink">
        {label}
      </label>

      <input
        id={id}
        // These two help screen readers: "this field has an error" and "here's the message"
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error || hint ? messageId : undefined}
        className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-ink outline-none transition focus:ring-2 focus:ring-brand/40 ${
          error ? "border-red-500" : "border-line focus:border-brand"
        }`}
        {...inputProps}
      />

      {(error || hint) && (
        <p id={messageId} className={`mt-1 text-xs ${error ? "text-red-600" : "text-muted"}`}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}