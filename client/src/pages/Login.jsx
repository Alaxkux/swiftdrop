// File: client/src/pages/Login.jsx
// The login page.

import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router";
import AuthCard from "../components/AuthCard.jsx";
import FormField from "../components/FormField.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { homeFor } from "../lib/roles.js";
import { toFieldErrors } from "../lib/forms.js";

export default function Login() {
  const { user, login } = useAuth();
  const location = useLocation();

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState(""); // a message for the whole form
  const [fieldErrors, setFieldErrors] = useState({}); // messages for single fields
  const [submitting, setSubmitting] = useState(false);

  // Already logged in (or just logged in)? Go to where they were heading, or to their own portal.
  // (If "where they were heading" isn't allowed for their role, ProtectedRoute redirects again.)
  if (user) {
    const wanted = location.state?.from?.pathname;
    return <Navigate to={wanted ?? homeFor(user.role)} replace />;
  }

  // Makes one change handler per field: update("email") returns a function for the email input
  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  async function handleSubmit(event) {
    event.preventDefault(); // stop the browser from reloading the page
    setError("");
    setFieldErrors({});
    setSubmitting(true);

    try {
      await login(form.email, form.password);
      // On success the user is set, this component re-renders, and <Navigate> above takes over
    } catch (err) {
      setError(err.message);
      setFieldErrors(toFieldErrors(err.errors));
      setSubmitting(false);
    }
  }

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Log in to continue"
      footer={
        <>
          New to SwiftDrop?{" "}
          <Link to="/register" className="font-medium text-brand hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* role="alert" makes screen readers read the error out immediately */}
        {error && (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        <FormField
          label="Email"
          type="email"
          name="email"
          autoComplete="email"
          value={form.email}
          onChange={update("email")}
          error={fieldErrors.email}
          required
        />

        <FormField
          label="Password"
          type="password"
          name="password"
          autoComplete="current-password"
          value={form.password}
          onChange={update("password")}
          error={fieldErrors.password}
          required
        />

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-brand/40 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Signing in..." : "Log in"}
        </button>
      </form>
    </AuthCard>
  );
}