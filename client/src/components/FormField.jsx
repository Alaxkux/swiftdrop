// File: client/src/components/FormField.jsx
// One labelled form control with an optional hint and error message.
// By default it's an <input>, but as="textarea" or as="select" works too.
// Any extra props (type, name, value, onChange, autoComplete...) are passed to the control.

import { useId } from "react";

export default function FormField({ label, error, hint, as: Control = "input", children, ...controlProps }) {
  // useId gives each field a unique id, so the label is properly connected to its control
  const id = useId();
  const messageId = `${id}-message`;

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-ink">
        {label}
      </label>

      <Control
        id={id}
        // These two help screen readers: "this field has an error" and "here's the message"
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error || hint ? messageId : undefined}
        className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-ink outline-none transition focus:ring-2 focus:ring-brand/40 ${
          error ? "border-red-500" : "border-line focus:border-brand"
        }`}
        {...controlProps}
      >
        {/* Only used by <select> (its options) and <textarea> */}
        {children}
      </Control>

      {(error || hint) && (
        <p id={messageId} className={`mt-1 text-xs ${error ? "text-red-600" : "text-muted"}`}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}