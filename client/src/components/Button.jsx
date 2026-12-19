// File: client/src/components/Button.jsx
// THE button. Every button and button-like link in the app uses this, so they all look the same.
//
//   <Button>Save</Button>                       a normal button
//   <Button type="submit">Save</Button>         a form submit button
//   <Button to="/customer/new">New</Button>     a link that looks like a button
//   variant: primary | secondary | danger | success      size: sm | md | lg

import { Link } from "react-router";

const VARIANTS = {
  primary: "bg-brand text-white hover:bg-blue-700 focus:ring-brand/40",
  secondary: "border border-line bg-white text-ink hover:bg-surface focus:ring-brand/40",
  danger: "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500/40",
  success: "bg-green-600 text-white hover:bg-green-700 focus:ring-green-500/40"
};

const SIZES = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2 text-sm",
  lg: "px-4 py-2.5 text-sm"
};

export default function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  to,
  className = "",
  type = "button", // "button" by default, so a stray button can never submit a form by accident
  ...props
}) {
  const classes = `inline-flex items-center justify-center rounded-lg font-semibold transition focus:ring-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
    VARIANTS[variant]
  } ${SIZES[size]} ${fullWidth ? "w-full" : ""} ${className}`;

  if (to) {
    return <Link to={to} className={classes} {...props} />;
  }

  return <button type={type} className={classes} {...props} />;
}