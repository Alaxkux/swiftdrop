// File: client/src/pages/admin/AdminDeliveries.jsx
// Every delivery on the platform, with a status filter, tracking search and paging.
// The filters live in the address bar (?status=PENDING&q=SD-2026&page=2).

import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import Button from "../../components/Button.jsx";
import Card from "../../components/Card.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import ErrorNotice from "../../components/ErrorNotice.jsx";
import FormField from "../../components/FormField.jsx";
import PageHeader from "../../components/PageHeader.jsx";
import Skeleton from "../../components/Skeleton.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import { useApiData } from "../../hooks/useApiData.js";
import { formatDateTime } from "../../lib/format.js";

const PAGE_SIZE = 20;

const STATUS_OPTIONS = [
  "PENDING",
  "ASSIGNED",
  "ACCEPTED",
  "PICKED_UP",
  "IN_TRANSIT",
  "DELIVERED",
  "FAILED",
  "CANCELLED",
  "RETURNED"
];

export default function AdminDeliveries() {
  const [params, setParams] = useSearchParams();

  // The current filters, read from the address
  const status = params.get("status") ?? "";
  const q = params.get("q") ?? "";
  const page = Math.max(parseInt(params.get("page"), 10) || 1, 1);

  // What's typed in the search box before "Search" is pressed
  const [search, setSearch] = useState(q);

  // Build the request address from the filters
  const query = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
  if (status) query.set("status", status);
  if (q) query.set("q", q);

  const { data, error, loading, reload } = useApiData(`/admin/deliveries?${query.toString()}`);

  // Changing a filter always goes back to page 1
  function applyFilters(next) {
    const filters = new URLSearchParams();
    if (next.status) filters.set("status", next.status);
    if (next.q) filters.set("q", next.q);
    setParams(filters);
  }

  // Changing page keeps the filters
  function goToPage(next) {
    const copy = new URLSearchParams(params);
    copy.set("page", String(next));
    setParams(copy);
  }

  const filtered = Boolean(status || q);

  return (
    <>
      <PageHeader
        title="Deliveries"
        subtitle="Every delivery on the platform"
        actions={
          <Button variant="secondary" onClick={reload}>
            Refresh
          </Button>
        }
      />

      {/* Filters */}
      <Card className="mb-5">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            applyFilters({ status, q: search.trim() });
          }}
          className="grid gap-4 sm:grid-cols-[200px_1fr_auto] sm:items-end"
        >
          <FormField
            label="Status"
            as="select"
            value={status}
            onChange={(event) => applyFilters({ status: event.target.value, q })}
          >
            <option value="">All statuses</option>
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option.replaceAll("_", " ").toLowerCase()}
              </option>
            ))}
          </FormField>

          <FormField
            label="Tracking number"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="SD-2026..."
            autoComplete="off"
          />

          <div className="flex gap-2">
            <Button type="submit">Search</Button>
            <Button
              variant="secondary"
              onClick={() => {
                setSearch("");
                applyFilters({ status: "", q: "" });
              }}
            >
              Clear
            </Button>
          </div>
        </form>
      </Card>

      {loading && <Skeleton count={4} className="h-14" />}

      {error && <ErrorNotice message={error.message} onRetry={reload} />}

      {data && data.deliveries.length === 0 && (
        <Card>
          <EmptyState
            icon="🔍"
            title={filtered ? "No deliveries match these filters" : "No deliveries yet"}
            text={filtered ? "Try a different status or clear the search." : "Deliveries will appear here as customers create them."}
          />
        </Card>
      )}

      {data && data.deliveries.length > 0 && (
        <>
          <Card className="p-0">
            {/* The table scrolls inside its own box, so the page itself never scrolls sideways */}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-line text-xs text-muted">
                  <tr>
                    <th className="px-5 py-3 font-medium">Tracking number</th>
                    <th className="px-3 py-3 font-medium">Status</th>
                    <th className="px-3 py-3 font-medium">Owner</th>
                    <th className="px-3 py-3 font-medium">Route</th>
                    <th className="px-3 py-3 font-medium">Rider</th>
                    <th className="px-5 py-3 font-medium">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {data.deliveries.map((delivery) => (
                    <tr key={delivery.id} className="hover:bg-surface">
                      <td className="px-5 py-3">
                        <Link
                          to={`/admin/deliveries/${delivery.id}`}
                          className="font-mono font-semibold text-brand hover:underline"
                        >
                          {delivery.trackingNumber}
                        </Link>
                      </td>
                      <td className="px-3 py-3">
                        <StatusBadge status={delivery.status} raw />
                      </td>
                      <td className="px-3 py-3 text-ink">{delivery.owner ?? "-"}</td>
                      <td className="px-3 py-3 text-ink">
                        {delivery.from} → {delivery.to}
                      </td>
                      <td className="px-3 py-3 text-ink">
                        {delivery.currentRider
                          ? `${delivery.currentRider} (${delivery.offerStatus.toLowerCase()})`
                          : "Unassigned"}
                      </td>
                      <td className="px-5 py-3 text-muted">{formatDateTime(delivery.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Paging controls */}
          <div className="mt-6 flex items-center justify-between text-sm">
            <Button variant="secondary" size="sm" onClick={() => goToPage(page - 1)} disabled={page <= 1}>
              Previous
            </Button>
            <p className="text-muted">
              Page {data.pagination.page} of {Math.max(data.pagination.totalPages, 1)} · {data.pagination.total} total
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