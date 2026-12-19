// File: client/src/lib/status.js
// How each delivery status looks to people: a friendly label and a colour.

export const STATUS_STYLES = {
  PENDING: { label: "Looking for a rider", classes: "bg-amber-100 text-amber-800" },
  ASSIGNED: { label: "Looking for a rider", classes: "bg-amber-100 text-amber-800" },
  ACCEPTED: { label: "Rider assigned", classes: "bg-blue-100 text-blue-800" },
  PICKED_UP: { label: "Package picked up", classes: "bg-indigo-100 text-indigo-800" },
  IN_TRANSIT: { label: "On the way", classes: "bg-sky-100 text-sky-800" },
  DELIVERED: { label: "Delivered", classes: "bg-green-100 text-green-800" },
  FAILED: { label: "Delivery attempt failed", classes: "bg-red-100 text-red-800" },
  RETURNED: { label: "Returned to sender", classes: "bg-gray-200 text-gray-700" },
  CANCELLED: { label: "Cancelled", classes: "bg-gray-200 text-gray-700" }
};

// Used if the server ever sends a status we don't know about
const FALLBACK_STYLE = { label: "Unknown status", classes: "bg-gray-200 text-gray-700" };

export function getStatusStyle(status) {
  return STATUS_STYLES[status] ?? FALLBACK_STYLE;
}

// Plain names for package sizes
export const SIZE_LABELS = {
  SMALL: "Small",
  MEDIUM: "Medium",
  LARGE: "Large",
  EXTRA_LARGE: "Extra large"
};

// After these statuses nothing more will happen, so we can stop checking for updates
export const FINISHED_STATUSES = ["DELIVERED", "CANCELLED", "RETURNED"];

// Tells the "check for updates" timer whether to keep going.
// Works for both the owner view and the public view, since both hold data.tracking.status.
// It lives here (outside any component) so its identity never changes between renders.
export function stillMoving(data) {
  return Boolean(data) && !FINISHED_STATUSES.includes(data.tracking.status);
}