// File: client/src/components/LiveMap.jsx
// The "Rider location" card. It asks the server where the rider is, and asks again every time
// the server says this delivery's rider moved.

import { useEffect } from "react";
import Card from "./Card.jsx";
import EmptyState from "./EmptyState.jsx";
import ErrorNotice from "./ErrorNotice.jsx";
import MapView from "./MapView.jsx";
import Skeleton from "./Skeleton.jsx";
import { useApiData } from "../hooks/useApiData.js";
import { useLive } from "../hooks/useLive.js";
import { timeAgo } from "../lib/format.js";
import { LOCATION_FRESH_MINUTES } from "../lib/geo.js";

const POLL_MS = 15000;

// Keep the safety-net timer going only while the package is on the way.
// Outside the component, so its identity never changes between renders.
function onTheWayNow(data) {
  return Boolean(data) && data.live.onTheWay;
}

export default function LiveMap({ path, deliveryId }) {
  const { subscribe } = useLive();
  const { data, error, loading, refresh } = useApiData(path, { pollMs: POLL_MS, shouldPoll: onTheWayNow });

  // The "location" doorbell: re-fetch when it's about THIS delivery.
  // (After a reconnect there's no payload, so we re-fetch to catch up.)
  useEffect(
    () =>
      subscribe((payload) => {
        if (!payload || payload.deliveryId === deliveryId) refresh();
      }, "location"),
    [subscribe, deliveryId, refresh]
  );

  let body;

  if (loading) {
    body = <Skeleton count={1} className="h-72" />;
  } else if (error) {
    body = <ErrorNotice message={error.message} />;
  } else if (!data.live.onTheWay) {
    body = (
      <EmptyState
        icon="🗺️"
        title="The map appears after pickup"
        text="Once the rider has your package, you'll see where they are."
      />
    );
  } else if (!data.live.rider) {
    body = (
      <EmptyState
        icon="📡"
        title="Waiting for the rider's location"
        text="The rider hasn't shared their location yet. It will appear here as soon as they do."
      />
    );
  } else {
    const { rider, pickup } = data.live;
    const ageMinutes = (Date.now() - new Date(rider.recordedAt).getTime()) / 60000;

    body = (
      <>
        <MapView rider={rider} pickup={pickup} />
        <p className="mt-3 text-sm text-ink">
          {rider.firstName} is on the way{rider.vehicleType ? ` by ${rider.vehicleType.toLowerCase()}` : ""}.
        </p>
        <p className="text-xs text-muted">Updated {timeAgo(rider.recordedAt)}</p>
        {ageMinutes > LOCATION_FRESH_MINUTES && (
          <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
            This position is a few minutes old. The rider may be in a spot with a weak signal.
          </p>
        )}
      </>
    );
  }

  return <Card title="Rider location">{body}</Card>;
}