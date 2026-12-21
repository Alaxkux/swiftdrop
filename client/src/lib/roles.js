// File: client/src/lib/roles.js
// Where each kind of user lands after logging in, how their role is displayed,
// and which links appear in their portal's navigation bar.

export const ROLE_HOME = {
  CUSTOMER: "/customer",
  RIDER: "/rider",
  BUSINESS: "/business",
  ADMIN: "/admin"
};

export const ROLE_LABEL = {
  CUSTOMER: "Customer",
  RIDER: "Rider",
  BUSINESS: "Business",
  ADMIN: "Admin"
};

// Navigation links per role. "end: true" means the link is only "active" on that exact address.
export const ROLE_NAV = {
  CUSTOMER: [
    { to: "/customer", label: "My deliveries", end: true },
    { to: "/customer/new", label: "New delivery" },
    { to: "/track", label: "Track a package" }
  ],
  BUSINESS: [
    { to: "/business", label: "Deliveries", end: true },
    { to: "/business/new", label: "New delivery" },
    { to: "/track", label: "Track a package" }
  ],
  RIDER: [
    { to: "/rider", label: "Dashboard", end: true },
    { to: "/rider/profile", label: "My profile" },
    { to: "/track", label: "Track a package" }
  ],
  ADMIN: [
    { to: "/admin", label: "Deliveries", end: true },
    { to: "/track", label: "Track a package" }
  ]
};

// The home page for a role (unknown roles go back to the login page)
export function homeFor(role) {
  return ROLE_HOME[role] ?? "/login";
}