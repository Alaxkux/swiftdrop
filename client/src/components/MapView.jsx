// File: client/src/components/MapView.jsx
// A small map with the rider (blue dot) and the pickup point (green dot).
// Uses Leaflet 1.9.4 and OpenStreetMap tiles. Dots are drawn shapes, so there are no image files to break.

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Where the map starts before the first position arrives (Lagos)
const LAGOS = [6.5244, 3.3792];

export default function MapView({ rider, pickup }) {
  const containerRef = useRef(null); // the <div> the map is drawn into
  const mapRef = useRef(null); // the Leaflet map itself
  const layersRef = useRef({}); // the dots we've drawn, so we can move them instead of redrawing

  // Plain values, so the effect below only re-runs when a coordinate really changes
  const riderLat = rider.latitude;
  const riderLng = rider.longitude;
  const pickupLat = pickup?.latitude ?? null;
  const pickupLng = pickup?.longitude ?? null;

  // Create the map ONCE, and remove it when the component goes away
  useEffect(() => {
    const map = L.map(containerRef.current).setView(LAGOS, 12);

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      // OpenStreetMap's licence requires this credit
      attribution: "© OpenStreetMap contributors"
    }).addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layersRef.current = {};
    };
  }, []);

  // Draw or move the dots whenever a position changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const layers = layersRef.current;
    const riderPoint = [riderLat, riderLng];

    // The rider's dot
    if (layers.rider) {
      layers.rider.setLatLng(riderPoint);
    } else {
      layers.rider = L.circleMarker(riderPoint, {
        radius: 10,
        color: "#FFFFFF",
        weight: 3,
        fillColor: "#2563EB",
        fillOpacity: 1
      })
        .bindTooltip("Rider")
        .addTo(map);
    }

    // The pickup dot (only if the pickup has coordinates)
    if (pickupLat !== null && pickupLng !== null) {
      const pickupPoint = [pickupLat, pickupLng];

      if (layers.pickup) {
        layers.pickup.setLatLng(pickupPoint);
      } else {
        layers.pickup = L.circleMarker(pickupPoint, {
          radius: 8,
          color: "#FFFFFF",
          weight: 3,
          fillColor: "#16A34A",
          fillOpacity: 1
        })
          .bindTooltip("Pickup")
          .addTo(map);
      }
    }

    if (!layers.fitted) {
      // The first time: zoom so both dots are in view
      const points = [riderPoint];
      if (pickupLat !== null && pickupLng !== null) points.push([pickupLat, pickupLng]);

      map.fitBounds(L.latLngBounds(points), { padding: [40, 40], maxZoom: 16 });
      layers.fitted = true;
    } else if (!map.getBounds().contains(riderPoint)) {
      // After that, only follow the rider if they leave the view (we never fight the viewer's own zooming)
      map.panTo(riderPoint);
    }
  }, [riderLat, riderLng, pickupLat, pickupLng]);

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="Map showing where the rider is"
      className="relative z-0 h-72 w-full overflow-hidden rounded-xl border border-line"
    />
  );
}