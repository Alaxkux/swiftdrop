// File: client/src/pages/PaymentReturn.jsx
// Where Paystack sends the customer afterwards. We don't believe the address or anything in it:
// we ask OUR server, which asks Paystack, what really happened.

import { useSearchParams } from "react-router";
import Button from "../components/Button.jsx";
import Card from "../components/Card.jsx";
import EmptyState from "../components/EmptyState.jsx";
import ErrorNotice from "../components/ErrorNotice.jsx";
import PageHeader from "../components/PageHeader.jsx";
import Skeleton from "../components/Skeleton.jsx";
import { useApiData } from "../hooks/useApiData.js";
import { useAuth } from "../hooks/useAuth.js";
import { homeFor } from "../lib/roles.js";

// What to say for each outcome
function Outcome({ payment, base, onRetry }) {
  const deliveryLink = `${base}/deliveries/${payment.deliveryId}`;

  if (payment.status === "SUCCESS") {
    return (
      <EmptyState
        icon="✅"
        title="Payment confirmed"
        text="Thank you. Your delivery is paid for."
        action={<Button to={deliveryLink}>Back to my delivery</Button>}
      />
    );
  }

  if (payment.status === "FAILED") {
    return (
      <EmptyState
        icon="⚠️"
        title="The payment didn't go through"
        text="You haven't been charged for this attempt. You can try again from the delivery page."
        action={<Button to={deliveryLink}>Back to my delivery</Button>}
      />
    );
  }

  // Still INITIATED: Paystack hasn't confirmed anything yet
  return (
    <EmptyState
      icon="⏳"
      title="Waiting for confirmation"
      text="We haven't heard back from Paystack yet. If you've just paid, give it a moment and check again."
      action={
        <div className="flex flex-wrap justify-center gap-2">
          <Button onClick={onRetry}>Check again</Button>
          <Button variant="secondary" to={deliveryLink}>
            Back to my delivery
          </Button>
        </div>
      }
    />
  );
}

export default function PaymentReturn() {
  const { user } = useAuth();
  const base = homeFor(user.role);

  // Paystack adds ?reference=... (and trxref=...) to the address
  const [params] = useSearchParams();
  const reference = params.get("reference") ?? params.get("trxref");

  // No reference means nothing to check, so we skip the request (the path is "" and shown as an error below)
  const { data, error, loading, reload } = useApiData(
    reference ? `/payments/verify/${encodeURIComponent(reference)}` : "/payments/verify/none"
  );

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title="Payment" />

      {!reference && <ErrorNotice message="This page needs a payment reference. Start from your delivery page." />}

      {reference && loading && <Skeleton count={1} className="h-40" />}

      {reference && error && <ErrorNotice message={error.message} onRetry={reload} />}

      {reference && data && (
        <Card>
          <Outcome payment={data.payment} base={base} onRetry={reload} />
        </Card>
      )}
    </div>
  );
}