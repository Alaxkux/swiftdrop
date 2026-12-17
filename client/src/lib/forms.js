// File: client/src/lib/forms.js
// Small helpers for forms.

// Turns the server's  [{ field: "email", message: "..." }]  into  { email: "..." }
// so each input can show its own error. If a field has several errors, we keep the first.
export function toFieldErrors(errors = []) {
  const result = {};

  for (const { field, message } of errors) {
    if (field && !(field in result)) result[field] = message;
  }

  return result;
}