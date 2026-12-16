# Day 18 — Admin Delivery Operations

**Date:** 15 December 2026
**Project:** SwiftDrop
**Stage:** Implementation — Backend (Admin Operations)

---

## 1. Goal

Give admins control of the operation: see every delivery, cancel one, mark a failed delivery as returned, and take a rider off a job (release or reassign), without letting admins create impossible delivery states.

## 2. What was built

- Filterable, paginated list of all deliveries.
- Full delivery detail for admins (recipient, every offer, internal history with notes).
- Cancel, mark returned, release and reassign.
- One new allowed status move: `ACCEPTED` → `PENDING`.
- A more truthful customer timeline when a rider is taken off a job.
- No database change, so no migration.

## 3. API endpoints (all ADMIN only)

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/v1/admin/deliveries?status=&q=&page=&limit=` | List deliveries. `status` must be a known status, `q` searches the tracking number, `limit` is capped at 100 |
| GET | `/api/v1/admin/deliveries/:id` | Full detail including internal notes |
| PATCH | `/api/v1/admin/deliveries/:id/cancel` | Body `{ "reason" }`. Allowed from `PENDING`, `ASSIGNED`, `ACCEPTED`. Active offers become `CANCELLED` |
| PATCH | `/api/v1/admin/deliveries/:id/return` | Optional body `{ "note" }`. Only from `FAILED`, to `RETURNED` |
| POST | `/api/v1/admin/deliveries/:id/release` | Body `{ "reason" }`. Takes the rider off; the delivery returns to `PENDING` |
| POST | `/api/v1/admin/deliveries/:id/reassign` | Body `{ "reason", "riderId"? }`. Release, then offer to a different rider |

### Errors

| Status | When |
|---|---|
| 401 / 403 | Not logged in / not an admin |
| 404 | Delivery not found or invalid id |
| 409 | Invalid status move, status changed during the request, nothing to release, or no eligible rider |
| 422 | Missing or invalid reason, or invalid filters |

## 4. Status table change

`ACCEPTED` may now move to `PENDING` (an admin took the rider off the job). `PICKED_UP` and `IN_TRANSIT` may not move back to `PENDING`, because once the package is with the rider it is no longer "in the queue". Every admin action still passes through `assertTransition`, so admins cannot skip steps either.

## 5. Behaviour

- Every change uses compare-and-set inside a transaction, with the history entry saved in the same transaction.
- Every admin action requires a written reason, saved in the internal history note.
- Cancel closes any active offer.
- Release requires exactly one active offer.
- Reassign is two steps (release, then offer). It is not a single transaction by design: the in-between state (`PENDING`, back in the queue) is valid. If the second step fails, the error says the delivery was released and is back in the queue.
- A rider who was released counts as "already offered", so the matching engine will not pick them again for that delivery.
- The customer timeline is cut back when a delivery returns to `PENDING`, so customers never see a rider who is no longer assigned.

## 6. Files added or changed

| File | Change |
|---|---|
| `server/src/utils/deliveryStatus.js` and `.test.js` | New arrow and tests |
| `server/src/utils/publicStatus.js` and `.test.js` | Timeline cut-back and test |
| `server/src/validators/adminDelivery.validators.js` | New |
| `server/src/services/adminDelivery.service.js` | New |
| `server/src/controllers/adminDelivery.controller.js` | New |
| `server/src/routes/admin.routes.js` | New routes |

## 7. Testing

- Unit tests: 28 in total (4 distance, 10 matching rules, 9 status guard, 5 public timeline).
- Postman scenarios: list and filters (including invalid filters), detail, cancel (pending, assigned, repeated, without a reason), reassign after an accepted offer, a rider who was replaced being refused (404), release and reassign refused once the package is picked up, failed delivery marked returned, repeated or wrong-state returns (409), and a customer token on admin routes (403).

## 8. Known limitations

- The history does not record which admin performed an action (no audit trail yet).
- Riders and customers are not notified. That needs notifications.
- No automatic dispatch: nothing offers a delivery to the next rider after a decline.
- Admins cannot override rider eligibility for a specific rider.
- Reassign is not a single transaction (by design, see section 5).

## 9. Next: Day 19

The frontend begins: React with Tailwind, routing, an API client and the authentication foundation (login, register and role-based protected routes).