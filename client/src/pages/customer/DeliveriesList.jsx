// File: client/src/pages/customer/DeliveriesList.jsx
// "My deliveries": a paged list of the customer's own deliveries.

import { Link, useSearchParams } from "react-router";
import ErrorNotice from "../../components/ErrorNotice.jsx";
import Skeleton from "../../components/Skeleton.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import { useApiData } from "../../hooks/useApiData.js";
import { formatDateTime } from "../../lib/format.js";

const PAGE_SIZE = 10;

// "Ikeja → Lekki", from the delivery's two locations
function describeRoute(locations) {
  const from = locations.find((place) => place.type === "PICKUP")?.city ?? "?";
  const to = locations.find((place) => place.type === "DESTINATION")?.city ?? "?";

  return `${from} → ${to}`;
}

export default function DeliveriesList() {
  // The page number lives in the address (?page=2), so refresh and the Back button work
  const [params, setParams] = useSearchParams();
  const page = Math.max(parseInt(params.get("page"), 10) || 1, 1);

  const { data, error, loading, reload } = useApiData(`/deliveries?page=${page}&limit=${PAGE_SIZE}`);

  const goToPage = (next) => setParams({ page: String(next) });

  return (
    <section>
      <div className="mb-6 flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">My deliveries</h1>
        <Link
          to="/customer/new"
          className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          New delivery
        </Link>
      </div>

      {loading && <Skeleton />}

      {error && <ErrorNotice message={error.message} onRetry={reload} />}

      {data && data.deliveries.length === 0 && (
        <div className="rounded-2xl border border-line bg-white p-8 text-center">
          <p className="font-medium text-ink">{page === 1 ? "No deliveries yet" : "Nothing on this page"}</p>
          <p className="mt-1 text-sm text-muted">
            {page === 1 ? "Create your first delivery to see it here." : "Try going back to the first page."}
          </p>
          <Link
            to={page === 1 ? "/customer/new" : "/customer"}
            className="mt-4 inline-block text-sm font-medium text-brand hover:underline"
          >
            {page === 1 ? "Create a delivery" : "Back to the first page"}
          </Link>
        </div>
      )}

      {data && data.deliveries.length > 0 && (
        <>
          <ul className="space-y-3">
            {data.deliveries.map((delivery) => (
              <li key={delivery.id}>
                <Link
                  to={`/customer/deliveries/${delivery.id}`}
                  className="block rounded-xl border border-line bg-white p-4 shadow-sm transition hover:border-brand/40 hover:shadow"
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
            <button
              type="button"
              onClick={() => goToPage(page - 1)}
              disabled={page <= 1}
              className="rounded-lg border border-line bg-white px-3 py-1.5 font-medium transition hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50"
            >
              Previous
            </button>
            <p className="text-muted">
              Page {data.pagination.page} of {Math.max(data.pagination.totalPages, 1)}
            </p>
            <button
              type="button"
              onClick={() => goToPage(page + 1)}
              disabled={page >= data.pagination.totalPages}
              className="rounded-lg border border-line bg-white px-3 py-1.5 font-medium transition hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </>
      )}
    </section>
  );
}