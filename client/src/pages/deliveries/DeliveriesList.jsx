// File: client/src/pages/deliveries/DeliveriesList.jsx
// The paged list of a customer's (or business's) own deliveries. Shared by both portals.

import { Link, useSearchParams } from "react-router";
import Button from "../../components/Button.jsx";
import Card from "../../components/Card.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import ErrorNotice from "../../components/ErrorNotice.jsx";
import PageHeader from "../../components/PageHeader.jsx";
import Skeleton from "../../components/Skeleton.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import { useApiData } from "../../hooks/useApiData.js";
import { useAuth } from "../../hooks/useAuth.js";
import { formatDateTime } from "../../lib/format.js";
import { homeFor } from "../../lib/roles.js";

const PAGE_SIZE = 10;

// "Ikeja → Lekki", from the delivery's two locations
function describeRoute(locations) {
  const from = locations.find((place) => place.type === "PICKUP")?.city ?? "?";
  const to = locations.find((place) => place.type === "DESTINATION")?.city ?? "?";

  return `${from} → ${to}`;
}

export default function DeliveriesList() {
  const { user } = useAuth();
  const base = homeFor(user.role); // "/customer" or "/business"

  // The page number lives in the address (?page=2), so refresh and the Back button work
  const [params, setParams] = useSearchParams();
  const page = Math.max(parseInt(params.get("page"), 10) || 1, 1);

  const { data, error, loading, reload } = useApiData(`/deliveries?page=${page}&limit=${PAGE_SIZE}`);

  const goToPage = (next) => setParams({ page: String(next) });

  return (
    <>
      <PageHeader
        title="My deliveries"
        subtitle="Everything you've sent, newest first"
        actions={<Button to={`${base}/new`}>New delivery</Button>}
      />

      {loading && <Skeleton />}

      {error && <ErrorNotice message={error.message} onRetry={reload} />}

      {data && data.deliveries.length === 0 && (
        <Card>
          <EmptyState
            icon="📦"
            title={page === 1 ? "No deliveries yet" : "Nothing on this page"}
            text={page === 1 ? "Create your first delivery to see it here." : "Try going back to the first page."}
            action={
              <Button to={page === 1 ? `${base}/new` : base}>
                {page === 1 ? "Create a delivery" : "Back to the first page"}
              </Button>
            }
          />
        </Card>
      )}

      {data && data.deliveries.length > 0 && (
        <>
          <ul className="space-y-3">
            {data.deliveries.map((delivery) => (
              <li key={delivery.id}>
                <Link
                  to={`${base}/deliveries/${delivery.id}`}
                  className="block rounded-2xl border border-line bg-white p-5 shadow-sm transition hover:border-brand/40 hover:shadow focus:ring-2 focus:ring-brand/40 focus:outline-none"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-mono text-sm font-semibold text-ink">{delivery.trackingNumber}</p>
                    <StatusBadge status={delivery.status} />
                  </div>
                  <p className="mt-2 text-sm text-ink">{describeRoute(delivery.locations)}</p>
                  <p className="mt-1 text-xs text-muted">
                    To {delivery.recipientName} · {formatDateTime(delivery.createdAt)}
                  </p>
                </Link>
              </li>
            ))}
          </ul>

          {/* Paging controls */}
          <div className="mt-6 flex items-center justify-between text-sm">
            <Button variant="secondary" size="sm" onClick={() => goToPage(page - 1)} disabled={page <= 1}>
              Previous
            </Button>
            <p className="text-muted">
              Page {data.pagination.page} of {Math.max(data.pagination.totalPages, 1)}
            </p>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => goToPage(page + 1)}
              disabled={page >= data.pagination.totalPages}
            >
              Next
            </Button>
          </div>
        </>
      )}
    </>
  );
}