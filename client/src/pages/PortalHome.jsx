// File: client/src/pages/PortalHome.jsx
// A "coming soon" page for a portal that hasn't been built yet, in the normal SwiftDrop look.

import Card from "../components/Card.jsx";
import EmptyState from "../components/EmptyState.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { useAuth } from "../hooks/useAuth.js";

export default function PortalHome({ title, heading, text, icon = "🛠️" }) {
  const { user } = useAuth();

  return (
    <>
      <PageHeader title={title} subtitle={`Welcome, ${user.name}`} />
      <Card>
        <EmptyState icon={icon} title={heading} text={text} />
      </Card>
    </>
  );
}