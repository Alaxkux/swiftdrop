// File: client/src/pages/RootRedirect.jsx
// The "/" address has no page of its own: it sends people where they belong.

import { Navigate } from "react-router";
import Spinner from "../components/Spinner.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { homeFor } from "../lib/roles.js";

export default function RootRedirect() {
  const { user, loading } = useAuth();

  if (loading) return <Spinner />;

  return <Navigate to={user ? homeFor(user.role) : "/login"} replace />;
}