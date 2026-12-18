// File: client/src/components/CopyButton.jsx
// A button that copies some text to the clipboard and briefly says "Copied!".

import { useEffect, useRef, useState } from "react";

export default function CopyButton({ text, label }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);

  // If the page closes while the "Copied!" message is showing, cancel its timer
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);

      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard access was blocked by the browser. Nothing else we can do.
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-medium text-ink transition hover:bg-surface focus:ring-2 focus:ring-brand/40 focus:outline-none"
    >
      {copied ? "Copied!" : label}
    </button>
  );
}