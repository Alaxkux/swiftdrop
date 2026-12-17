// File: client/src/lib/roles.js
// Where each kind of user lands after logging in, and how their role is displayed.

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

// The home page for a role (unknown roles go back to the login page)
export function homeFor(role) {
  return ROLE_HOME[role] ?? "/login";
}