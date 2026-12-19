// File: client/src/components/Brand.jsx
// The SwiftDrop name in the header. It's always shown on the navy header, so the text is light.

import { Link } from "react-router";

export default function Brand() {
  return (
    <Link to="/" className="text-lg font-bold text-white focus:ring-2 focus:ring-white/40 focus:outline-none">
      Swift<span className="text-accent">Drop</span>
    </Link>
  );
}