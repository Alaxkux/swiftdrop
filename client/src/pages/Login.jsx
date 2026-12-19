// File: client/src/pages/Login.jsx
// The login page.

import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router";
import AuthCard from "../components/AuthCard.jsx";
import Button from "../components/Button.jsx";
import ErrorNotice from "../components/ErrorNotice.jsx";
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
        {error && <ErrorNotice message={error} />}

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

        <Button type="submit" size="lg" fullWidth disabled={submitting}>
          {submitting ? "Signing in..." : "Log in"}
        </Button>
      </form>
    </AuthCard>
  );
}