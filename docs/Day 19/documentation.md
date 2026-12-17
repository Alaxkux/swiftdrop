# Day 19 — React Foundation and Authentication Screens

**Date:** 16 December 2026
**Project:** SwiftDrop
**Stage:** Implementation — Frontend (Foundation)

---

## 1. Goal

Start the frontend: styling, routing, a single API layer, and login and registration that send each role to its own portal.

## 2. Tooling decisions

| Choice | Detail |
|---|---|
| Styling | Tailwind CSS v4 through the `@tailwindcss/vite` plugin. Figma design-system colours defined in `@theme` (navy, brand blue, accent orange, surface, line, ink, muted) and the Inter font |
| Routing | React Router v8 in declarative mode. Everything imports from `react-router` (the `react-router-dom` package no longer exists in v8) |
| API address | `VITE_API_URL` in `client/.env`. `VITE_` variables are public, so no secrets go there |
| Token storage | `localStorage`, with the token sent in the `Authorization: Bearer` header (the Day 11 decision) |

## 3. Structure (`client/src`)

| Folder | Contents |
|---|---|
| `lib/` | `api.js` (the single doorway to the server), `roles.js`, `forms.js` |
| `context/` | `authContext.js`, `AuthProvider.jsx` |
| `hooks/` | `useAuth.js` |
| `components/` | `Spinner`, `FormField`, `AuthCard`, `ProtectedRoute`, `PortalLayout` |
| `pages/` | `Login`, `Register`, `PortalHome` (placeholder), `RootRedirect`, `NotFound` |

## 4. How it works

- **API layer:** every request goes through `api()`, which attaches the token, turns failures into an `ApiError` (status, message and field errors, with status 0 meaning the server could not be reached), and signs the user out on a 401 when a token was sent.
- **Startup:** if a saved token exists, the app calls `GET /auth/me` while showing a loading state. This avoids a login-page flash on refresh.
- **Login and register:** field errors from the server's 422 responses are shown under the matching inputs. Optional empty fields are not sent. Admins cannot sign up from the UI.
- **Redirects:** logged-in users on the login page go to where they were heading or to their own portal. Logged-out users on a portal page go to login and return afterwards.

## 5. Portals

| Role | Address |
|---|---|
| CUSTOMER | `/customer` |
| RIDER | `/rider` |
| BUSINESS | `/business` |
| ADMIN | `/admin` |

Every portal is wrapped by `ProtectedRoute` (role check) and `PortalLayout` (header with name, role badge and log out). Pages are placeholders for now.

## 6. Security notes

- Route guards only improve the experience. Real access control stays on the server, which checks the token and role on every request.
- React escapes rendered text, and `dangerouslySetInnerHTML` is not used.
- `localStorage` can be read by any script running on the page, so a cross-site scripting bug would expose the token. This trade-off will be revisited before deployment (httpOnly cookies are the alternative).
- Logging out only forgets the token in the current browser. The token remains valid on the server until it expires.

## 7. Testing

- Manual: redirect to login, register for each role, refresh keeps the session, logout, guarded addresses, role redirects, wrong password, duplicate email, weak password, missing business name, a corrupted token, and the server being stopped.
- `npm run lint`: 0 warnings, 0 errors (19 files).
- `npm run build`: succeeded in 1.30 s (109 modules; JavaScript 269.85 kB, 85.38 kB gzipped; CSS 15.27 kB, 3.96 kB gzipped).

## 8. Known limitations

- Portal pages are placeholders.
- No "forgot password" yet.
- No frontend automated tests yet.
- Token storage trade-off and local-only logout (see section 6).

## 9. Next: Day 20

The customer's first real screens: create a delivery, view deliveries with status badges, and a tracking page, plus public tracking by tracking number.