// File: client/src/pages/NotFound.jsx
// Shown for any address that doesn't exist.

import Button from "../components/Button.jsx";
import Card from "../components/Card.jsx";
import EmptyState from "../components/EmptyState.jsx";

export default function NotFound() {
  return (
    <Card className="mx-auto max-w-md">
      <EmptyState
        icon="🧭"
        title="Page not found"
        text="We couldn't find that page. It may have moved, or the address may be mistyped."
        action={<Button to="/">Go back home</Button>}
      />
    </Card>
  );
}