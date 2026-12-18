// File: client/src/lib/format.js
// Small helpers for showing values nicely.

// One shared formatter, e.g. "16 Dec 2026, 3:45 pm"
const dateTimeFormat = new Intl.DateTimeFormat("en-NG", {
  dateStyle: "medium",
  timeStyle: "short"
});

export function formatDateTime(value) {
  const date = new Date(value);

  // An unreadable date shows nothing instead of "Invalid Date"
  return Number.isNaN(date.getTime()) ? "" : dateTimeFormat.format(date);
}