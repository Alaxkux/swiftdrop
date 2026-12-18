// File: client/src/components/Skeleton.jsx
// Grey pulsing placeholder boxes shown while data loads.

export default function Skeleton({ count = 3, className = "h-20" }) {
  return (
    // aria-busy tells assistive tech that this area is still loading
    <div aria-busy="true" aria-label="Loading" className="space-y-3">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className={`animate-pulse rounded-xl border border-line bg-white ${className}`} />
      ))}
    </div>
  );
}