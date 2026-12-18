// File: client/src/components/Timeline.jsx
// A vertical timeline of a delivery's progress. The newest step is highlighted.
// steps: [{ status, label, at }], oldest first.

import { formatDateTime } from "../lib/format.js";

export default function Timeline({ steps }) {
  return (
    <ol aria-label="Delivery progress" className="relative space-y-5 border-l border-line pl-6">
      {steps.map((step, index) => {
        const latest = index === steps.length - 1;

        return (
          <li key={`${step.status}-${step.at}`} className="relative">
            {/* The dot sitting on the vertical line */}
            <span
              aria-hidden="true"
              className={`absolute top-1 -left-[31px] h-3 w-3 rounded-full border-2 border-white ring-2 ${
                latest ? "bg-brand ring-brand/40" : "bg-line ring-line"
              }`}
            />
            <p className={`text-sm ${latest ? "font-semibold text-ink" : "text-muted"}`}>{step.label}</p>
            <p className="text-xs text-muted">{formatDateTime(step.at)}</p>
          </li>
        );
      })}
    </ol>
  );
}