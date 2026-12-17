// File: client/src/pages/Register.jsx
// The sign-up page. Admins can't sign up here on purpose (the server refuses it too).

import { useState } from "react";
import { Link, Navigate } from "react-router";
import AuthCard from "../components/AuthCard.jsx";
import FormField from "../components/FormField.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { homeFor } from "../lib/roles.js";
import { toFieldErrors } from "../lib/forms.js";

// The three kinds of account anyone can create
const ROLE_OPTIONS = [
  { value: "CUSTOMER", title: "Customer", text: "Send packages" },
  { value: "RIDER", title: "Rider", text: "Deliver packages" },
  { value: "BUSINESS", title: "Business", text: "Manage many shipments" }
];

export default function Register() {
  const { user, register } = useAuth();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "CUSTOMER",
    phone: "",
    businessName: ""
  });
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Already logged in? Go to your portal.
  if (user) return <Navigate to={homeFor(user.role)} replace />;

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setFieldErrors({});
    setSubmitting(true);

    // Only send what the server needs. Empty optional fields are left out,
    // because the server would reject an empty phone number as "too short".
    const details = {
      name: form.name,
      email: form.email,
      password: form.password,
      role: form.role
    };
    if (form.phone.trim()) details.phone = form.phone;
    if (form.role === "BUSINESS") details.businessName = form.businessName;

    try {
      await register(details);
      // Success: the user is set and <Navigate> above sends them to their portal
    } catch (err) {
      const errors = toFieldErrors(err.errors);
      setFieldErrors(errors);
      // Show the general message too, unless it only repeats "Validation failed"
      setError(err.status === 422 ? "Please fix the highlighted fields." : err.message);
      setSubmitting(false);
    }
  }

  return (
    <AuthCard
      title="Create your account"
      subtitle="It only takes a minute"
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-brand hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Choosing the kind of account */}
        <fieldset>
          <legend className="mb-1 block text-sm font-medium text-ink">I want to...</legend>
          <div className="grid grid-cols-3 gap-2">
            {ROLE_OPTIONS.map((option) => (
              <label
                key={option.value}
                className="cursor-pointer rounded-lg border border-line bg-white p-3 text-center text-sm transition has-checked:border-brand has-checked:bg-brand/5"
              >
                {/* The real radio button is hidden visually but still works with keyboards and screen readers */}
                <input
                  type="radio"
                  name="role"
                  value={option.value}
                  checked={form.role === option.value}
                  onChange={update("role")}
                  className="sr-only"
                />
                <span className="block font-semibold text-ink">{option.title}</span>
                <span className="mt-0.5 block text-xs text-muted">{option.text}</span>
              </label>
            ))}
          </div>
          {fieldErrors.role && <p className="mt-1 text-xs text-red-600">{fieldErrors.role}</p>}
        </fieldset>

        <FormField
          label="Full name"
          name="name"
          autoComplete="name"
          value={form.name}
          onChange={update("name")}
          error={fieldErrors.name}
          required
        />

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

        {/* Only businesses need this */}
        {form.role === "BUSINESS" && (
          <FormField
            label="Business name"
            name="businessName"
            autoComplete="organization"
            value={form.businessName}
            onChange={update("businessName")}
            error={fieldErrors.businessName}
            required
          />
        )}

        <FormField
          label="Phone (optional)"
          type="tel"
          name="phone"
          autoComplete="tel"
          value={form.phone}
          onChange={update("phone")}
          error={fieldErrors.phone}
        />

        <FormField
          label="Password"
          type="password"
          name="password"
          autoComplete="new-password"
          value={form.password}
          onChange={update("password")}
          error={fieldErrors.password}
          hint="At least 8 characters, with a letter and a number"
          required
        />

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-brand/40 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Creating account..." : "Create account"}
        </button>
      </form>
    </AuthCard>
  );
}