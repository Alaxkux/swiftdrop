// File: client/src/components/AuthCard.jsx
// The centred card used by the login and sign-up pages. It sits inside the shared page frame.

import Card from "./Card.jsx";

export default function AuthCard({ title, subtitle, children, footer }) {
  return (
    <div className="mx-auto w-full max-w-md">
      <Card className="sm:p-8">
        <h1 className="text-xl font-semibold text-ink">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
        <div className="mt-6">{children}</div>
      </Card>

      {footer && <p className="mt-4 text-center text-sm text-muted">{footer}</p>}
    </div>
  );
}