// File: server/src/utils/publicStatus.js
// Turns our internal delivery history into a clean timeline a CUSTOMER can read.
// It only ever uses fixed labels. It never copies internal notes.

// The friendly name of each status
export const PUBLIC_STATUS_LABELS = {
  PENDING: "Looking for a rider",
  ASSIGNED: "Looking for a rider", // an offer is out, but the customer doesn't need to know that
  ACCEPTED: "Rider assigned",
  PICKED_UP: "Package picked up",
  IN_TRANSIT: "On the way",
  DELIVERED: "Delivered",
  FAILED: "Delivery attempt failed",
  RETURNED: "Returned to sender",
  CANCELLED: "Cancelled"
};

export function getPublicLabel(status) {
  return PUBLIC_STATUS_LABELS[status] ?? "Status unavailable";
}

// history must be sorted OLDEST FIRST: [{ status, createdAt }, ...]
export function buildPublicTimeline(history) {
  const timeline = [];

  history.forEach((entry, index) => {
    // "Offered to a rider" is internal housekeeping, so we hide it
    if (entry.status === "ASSIGNED") return;

    if (entry.status === "PENDING") {
      if (index === 0) {
        timeline.push({ status: "PENDING", label: "Delivery request received", at: entry.createdAt });
        return;
      }

      // A later PENDING means an offer was declined or expired, or a rider was taken off the job.
      // Any "rider assigned" step is now undone, so we cut the timeline back to its first step.
      timeline.length = Math.min(timeline.length, 1);
      return;
    }

    // We build a NEW object with only three fields, so internal notes can't leak through
    timeline.push({ status: entry.status, label: getPublicLabel(entry.status), at: entry.createdAt });
  });

  return timeline;
}