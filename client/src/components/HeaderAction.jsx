// File: client/src/components/HeaderAction.jsx
// A small link or button for the navy header (Log in, Sign up, Log out...).
// Give it "to" to make it a link, or "onClick" to make it a button.

import { Link } from "react-router";

export default function HeaderAction({ to, outlined = false, children, ...props }) {
  // "outlined" adds a thin white border, used for the main action
  const classes = `rounded-lg px-3 py-1.5 text-xs font-medium transition focus:ring-2 focus:ring-white/40 focus:outline-none ${
    outlined ? "border border-white/20 text-white hover:bg-white/10" : "text-white/80 hover:bg-white/10 hover:text-white"
  }`;

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <button type="button" className={classes} {...props}>
      {children}
    </button>
  );
}