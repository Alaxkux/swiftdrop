// File: client/src/components/ProtectedRoute.jsx
// The bouncer for pages. Remember: this is for USER EXPERIENCE only.
// The real protection is on the server, which checks the token and role on every request.

import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../hooks/useAuth.js";
import { homeFor } from "../lib/roles.js";
import Spinner from "./Spinner.jsx";

export default function ProtectedRoute({ allowedRoles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Still checking the saved token: wait, don't redirect yet
  if (loading) return <Spinner />;

  // Not logged in: go to login, and remember where they wanted to go
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Logged in, but this isn't their portal: send them to their own
  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={homeFor(user.role)} replace />;
  }

  // Allowed: show the page inside
  return <Outlet />;
}