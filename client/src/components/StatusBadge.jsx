// File: client/src/components/StatusBadge.jsx
// A small coloured pill showing a delivery's status in plain words.

import { getStatusStyle } from "../lib/status.js";

export default function StatusBadge({ status }) {
  const { label, classes } = getStatusStyle(status);

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${classes}`}>
      {label}
    </span>
  );
}