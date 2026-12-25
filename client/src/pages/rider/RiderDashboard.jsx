// File: client/src/pages/rider/RiderDashboard.jsx
// The rider's home: availability, location, incoming offers and the active delivery.
// New offers arrive instantly through the live connection (a slow timer is only a safety net).

import { useCallback, useEffect, useState } from "react";
import Card from "../../components/Card.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import ErrorNotice from "../../components/ErrorNotice.jsx";
import PageHeader from "../../components/PageHeader.jsx";
import Skeleton from "../../components/Skeleton.jsx";
import StatCard from "../../components/StatCard.jsx";
import AvailabilityCard from "../../components/rider/AvailabilityCard.jsx";
import JobCard from "../../components/rider/JobCard.jsx";
import LiveShareCard from "../../components/rider/LiveShareCard.jsx";
import LocationCard from "../../components/rider/LocationCard.jsx";
import OfferCard from "../../components/rider/OfferCard.jsx";
import { useApiData } from "../../hooks/useApiData.js";
import { useAuth } from "../../hooks/useAuth.js";
import { timeAgo } from "../../lib/format.js";

const ASSIGNMENT_POLL_MS = 10000;

// Always keep the safety-net timer going (defined outside the component so it isn't restarted every render)
const always = () => true;

export default function RiderDashboard() {
  const { user } = useAuth();

  const profileQuery = useApiData("/rider/profile");
  const assignmentsQuery = useApiData("/rider/assignments", { pollMs: ASSIGNMENT_POLL_MS, shouldPoll: always });

  // A short confirmation message after the rider does something
  const [notice, setNotice] = useState("");

  const { refresh: refreshProfile } = profileQuery;
  const { refresh: refreshAssignments } = assignmentsQuery;

  // Clear the message after 6 seconds (and always clean up the timer)
  useEffect(() => {
    if (!notice) return;

    const timer = setTimeout(() => setNotice(""), 6000);
    return () => clearTimeout(timer);
  }, [notice]);

  // Called by the cards after an action: show the message and quietly refresh everything
  const handleChanged = useCallback(
    (message) => {
      if (message) setNotice(message);
      refreshAssignments();
      refreshProfile();
    },
    [refreshAssignments, refreshProfile]
  );

  if (profileQuery.loading || assignmentsQuery.loading) {
    return (
      <>
        <PageHeader title="Rider dashboard" subtitle={`Welcome back, ${user.name}`} />
        <Skeleton count={3} className="h-28" />
      </>
    );
  }

  const failure = profileQuery.error ?? assignmentsQuery.error;
  if (failure) {
    return (
      <>
        <PageHeader title="Rider dashboard" />
        <ErrorNotice
          message={failure.message}
          onRetry={() => {
            profileQuery.reload();
            assignmentsQuery.reload();
          }}
        />
      </>
    );
  }

  const profile = profileQuery.data.profile;
  const assignments = assignmentsQuery.data.assignments;

  // Offers are waiting for an answer, jobs are accepted deliveries in progress
  const offers = assignments.filter((assignment) => assignment.status === "PENDING");
  const jobs = assignments.filter((assignment) => assignment.status === "ACCEPTED");

  return (
    <>
      <PageHeader title="Rider dashboard" subtitle={`Welcome back, ${user.name}`} />

      {notice && (
        <div role="status" className="mb-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          {notice}
        </div>
      )}

      {/* The numbers at a glance */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Status" value={profile.isAvailable ? "Online" : "Offline"} />
        <StatCard
          label="Vehicle"
          value={profile.vehicleType ? profile.vehicleType.charAt(0) + profile.vehicleType.slice(1).toLowerCase() : "Not set"}
          hint={profile.vehicleNumber ?? "Add it in My profile"}
        />
        <StatCard
          label="Location"
          value={profile.lastLocationAt ? timeAgo(profile.lastLocationAt) : "Not shared"}
        />
        <StatCard label="Open offers" value={offers.length} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card title={`Delivery offers (${offers.length})`}>
            {offers.length === 0 ? (
              <EmptyState
                icon="🛵"
                title="No offers right now"
                text={
                  profile.isAvailable
                    ? "Stay on this page. New offers appear here automatically."
                    : "Switch to online to start receiving offers."
                }
              />
            ) : (
              <div className="space-y-4">
                {offers.map((assignment) => (
                  <OfferCard
                    key={assignment.id}
                    assignment={assignment}
                    onAnswered={handleChanged}
                    onExpired={refreshAssignments}
                  />
                ))}
              </div>
            )}
          </Card>

          <Card title="Active delivery">
            {jobs.length === 0 ? (
              <EmptyState icon="📦" title="No active delivery" text="Deliveries you accept will appear here." />
            ) : (
              <div className="space-y-4">
                {jobs.map((assignment) => (
                  <JobCard key={assignment.id} assignment={assignment} onChanged={handleChanged} />
                ))}
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <AvailabilityCard profile={profile} onChanged={handleChanged} />
          <LocationCard profile={profile} onChanged={handleChanged} />

          {/* Only while holding a delivery. The "key" makes a NEW delivery start with a fresh, switched-off card. */}
          {jobs.length > 0 && <LiveShareCard key={jobs.map((job) => job.id).join(",")} />}
        </div>
      </div>
    </>
  );
}