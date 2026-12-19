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

// 105 seconds -> "01:45"
export function formatCountdown(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

// A time in the past, in plain words: "just now", "3 min ago", "2 hr ago"
export function timeAgo(value) {
  const then = new Date(value).getTime();
  if (Number.isNaN(then)) return "";

  const seconds = Math.max(0, Math.round((Date.now() - then) / 1000));
  if (seconds < 60) return "just now";

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;

  return `${Math.floor(hours / 24)} days ago`;
}