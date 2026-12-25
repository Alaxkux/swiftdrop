// File: client/src/components/PaymentCard.jsx
// The "Payment" card on a delivery page: the price, and a Pay button or a "Paid" badge.

import { useState } from "react";
import Button from "./Button.jsx";
import Card from "./Card.jsx";
import ErrorNotice from "./ErrorNotice.jsx";
import Skeleton from "./Skeleton.jsx";
import { useApiData } from "../hooks/useApiData.js";
import { api } from "../lib/api.js";
import { formatDateTime } from "../lib/format.js";

// 150000 kobo -> "₦1,500.00". The server sends whole kobo; we only divide here, for display.
const money = (kobo, currency) =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency }).format(kobo / 100);

export default function PaymentCard({ deliveryId }) {
  const { data, error, loading, reload } = useApiData(`/payments/delivery/${encodeURIComponent(deliveryId)}`);
  const [busy, setBusy] = useState(false);
  const [payError, setPayError] = useState("");

  async function pay() {
    setBusy(true);
    setPayError("");

    try {
      const response = await api("/payments/initialize", { method: "POST", body: { deliveryId } });
      const { hostname, protocol } = new URL(response.data.authorizationUrl);

      // Only ever send the customer to Paystack itself, over https
      if (protocol !== "https:" || !hostname.endsWith("paystack.com")) {
        throw new Error("Unexpected payment address");
      }

      window.location.assign(response.data.authorizationUrl);
    } catch (err) {
      setPayError(err.message || "Could not start the payment.");
      setBusy(false);
    }
  }

  if (loading) return <Skeleton count={1} className="h-28" />;
  if (error) return <ErrorNotice message={error.message} onRetry={reload} />;

  const { amountKobo, currency, paid, paidAt } = data.payment;

  return (
    <Card title="Payment">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-2xl font-semibold text-ink">{money(amountKobo, currency)}</p>
          <p className="text-xs text-muted">
            {paid ? `Paid ${formatDateTime(paidAt)}` : "Delivery fee, based on package size"}
          </p>
        </div>

        {paid ? (
          <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-800">Paid</span>
        ) : (
          <Button onClick={pay} disabled={busy}>
            {busy ? "Opening Paystack..." : `Pay ${money(amountKobo, currency)}`}
          </Button>
        )}
      </div>

      {payError && (
        <div className="mt-3">
          <ErrorNotice message={payError} />
        </div>
      )}

      {!paid && (
        <p className="mt-3 text-xs text-muted">
          Payments are handled by Paystack. SwiftDrop never sees your card details. (Test mode: no real money.)
        </p>
      )}
    </Card>
  );
}