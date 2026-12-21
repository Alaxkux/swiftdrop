// File: client/src/components/StatusBadge.jsx
// A small coloured pill showing a delivery's status.
// By default it uses the friendly wording customers see. With raw, it shows the real
// internal status ("in transit"), which is what admins need.

import { getStatusStyle } from "../lib/status.js";

export default function StatusBadge({ status, raw = false }) {
  const { label, classes } = getStatusStyle(status);
  const text = raw ? status.replaceAll("_", " ").toLowerCase() : label;

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
        raw ? "capitalize" : ""
      } ${classes}`}
    >
      {text}
    </span>
  );
}