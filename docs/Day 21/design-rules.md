# SwiftDrop Design Rules

One look for every page. New pages must be built from the shared components, never with their own styling.

## The look

- **Page:** light grey (`surface`) that fills the full screen height
- **Header:** navy (`navy`), brand on the left, actions on the right
- **Navigation bar:** white, with a blue underline on the active link (portals only)
- **Content:** a centred column (max width 6xl) of white, rounded-2xl cards with a thin `line` border and a soft shadow
- **Footer:** white, pinned to the bottom
- **Font:** Inter

## Colours (defined once in `client/src/index.css`)

| Name | Use |
|---|---|
| `navy` | Header, brand |
| `brand` | Primary buttons, links, active navigation |
| `accent` | The "Drop" in the logo |
| `surface` | Page background |
| `line` | Borders |
| `ink` | Main text |
| `muted` | Secondary text |

## Building blocks (`client/src/components`)

| Component | Use |
|---|---|
| `AppShell` | The frame (used through `PublicLayout` and `PortalLayout`) |
| `PageHeader` | Page title, subtitle, back link and actions |
| `Card` | Every block of content (`as="fieldset"` for form groups) |
| `Button` | Every button and button-like link (`primary`, `secondary`, `danger`, `success`) |
| `FormField` | Every input, select and textarea |
| `EmptyState` | Whenever a list has nothing in it |
| `StatCard` | Numbers at a glance on dashboards |
| `StatusBadge`, `Timeline` | Delivery status and progress |
| `ErrorNotice`, `Skeleton`, `Spinner` | Errors and loading |
| `Toggle` | On/off switches |

## Rules

1. Pages never write their own button, card or input styles. If something is missing, add it as a component.
2. Every page has a `PageHeader` and sits inside `AppShell`.
3. Every list has a loading state (`Skeleton`), an error state (`ErrorNotice` with retry) and an empty state (`EmptyState`).
4. Colours come from the theme names above, never raw hex values.
5. Every control is reachable by keyboard with a visible focus ring, and every input has a real label.
6. Errors are announced with `role="alert"`, confirmations with `role="status"`.
7. Check pages at 375 px wide: no sideways scrolling.

## Checklist for a new page

- [ ] Uses `PageHeader`, `Card` and `Button`
- [ ] Handles loading, error and empty states
- [ ] Works with the keyboard
- [ ] Looks right at 375 px
- [ ] `npm run lint` and `npm run build` are clean