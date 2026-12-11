// File: server/src/utils/geo.js
// Distance between two points on Earth.

// Average radius of the Earth in kilometres
const EARTH_RADIUS_KM = 6371;

// The formula works in radians, not degrees
function toRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

// Haversine formula: the straight-line ("as the crow flies") distance in km
// between two latitude/longitude points, curving around the globe.
// NOTE: this is NOT road distance. Roads are longer. We'll improve this with maps later.
export function haversineKm(lat1, lon1, lat2, lon2) {
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLon / 2) ** 2;

  // Math.min protects against tiny rounding errors pushing "a" just above 1
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(a)));
}