# Day 16 — Assignments: Offer, Accept/Reject, Expiry and the Status Guard

**Date:** 13 December 2026
**Project:** SwiftDrop
**Stage:** Implementation — Backend (Rider Assignment, part 2)

---

## 1. Goal

Turn the matching engine's output into a real offer, let the rider accept or reject it, expire unanswered offers, and make sure a delivery can never be given to two riders at once.

## 2. What was built

- Admin makes an offer for a delivery (best candidate, or a chosen eligible rider).
- Rider lists their offers and accepts or rejects them.
- Offers expire when not answered in time.
- A status-transition guard: the single place that defines how a delivery may change status.
- Concurrency protection against double assignment.
- A rider can no longer go offline while holding a job.

## 3. Database changes

Migration: `add_offer_expiry_and_guards` (created with `--create-only`, then extended by hand with raw SQL).

| Change | Purpose |
|---|---|
| `Assignment.expiresAt` (optional) | When an unanswered offer expires |
| Partial unique index `Assignment_one_active_per_delivery` | A delivery can have at most one active (`PENDING` or `ACCEPTED`) assignment |
| Partial unique index `Assignment_one_pending_per_rider` | A rider can have at most one offer waiting for an answer |

Prisma's schema language cannot describe partial indexes, so they exist only in the migration SQL. The migration file must stay in version control, and the indexes must not be dropped.

## 4. API endpoints

| Method | Route | Access | Purpose |
|---|---|---|---|
| POST | `/api/v1/admin/deliveries/:id/assign` | ADMIN | Offer a delivery. Optional body `{ "riderId": "..." }`; otherwise the top candidate is used |
| POST | `/api/v1/admin/assignments/expire-stale` | ADMIN | Close all timed-out offers; returns how many |
| GET | `/api/v1/rider/assignments` | RIDER | The rider's waiting offers and in-progress jobs |
| POST | `/api/v1/assignments/:id/respond` | RIDER | Body `{ "action": "ACCEPT" }` or `{ "action": "REJECT" }` |
| PATCH | `/api/v1/rider/availability` | RIDER | Now returns 409 when going offline while holding a job |

### Errors

| Status | When |
|---|---|
| 401 / 403 | Not logged in / wrong role |
| 404 | Delivery, rider or assignment not found, including offers that belong to another rider |
| 409 | Delivery not `PENDING`; no eligible rider; rider not eligible; delivery just taken by another request; offer expired or already answered; going offline while holding a job; invalid status move |
| 422 | Invalid body (for example an action other than ACCEPT or REJECT) |

## 5. Offer lifecycle

| Event | Assignment | Delivery | History note |
|---|---|---|---|
| Offer made | `PENDING` | `PENDING` → `ASSIGNED` | "Offered to a rider" |
| Rider accepts | → `ACCEPTED` | `ASSIGNED` → `ACCEPTED` | "Rider accepted the delivery" |
| Rider rejects | → `REJECTED` | `ASSIGNED` → `PENDING` | "Offer declined. Looking for another rider" |
| Offer expires | → `EXPIRED` | `ASSIGNED` → `PENDING` | "Offer expired. Looking for another rider" |

Offers last `offerTimeoutSeconds` (120) from `server/src/config/assignment.js`. Expiry is lazy: stale offers are closed when a rider lists offers, an admin makes an offer, or an admin calls `expire-stale`.

## 6. Status transition guard

Defined in `server/src/utils/deliveryStatus.js`. From each status, only these moves are allowed:

| From | Allowed next |
|---|---|
| PENDING | ASSIGNED, CANCELLED |
| ASSIGNED | ACCEPTED, PENDING, CANCELLED |
| ACCEPTED | PICKED_UP, CANCELLED |
| PICKED_UP | IN_TRANSIT, FAILED |
| IN_TRANSIT | DELIVERED, FAILED |
| FAILED | RETURNED |
| DELIVERED, CANCELLED, RETURNED | none |

Invalid moves throw a 409 error.

## 7. Concurrency strategy

Problem: two requests can both read a delivery as `PENDING` and both assign it.

Two layers of protection:

1. **Compare-and-set inside a transaction.** Updates carry their condition, for example `updateMany({ where: { id, status: "PENDING" }, data: { status: "ASSIGNED" } })`. The returned `count` tells us if we won (1) or lost (0). Losing throws a 409.
2. **Database safety nets.** The two partial unique indexes reject a second active offer even if the code were wrong. A violation (`P2002`) becomes a 409.

Creating the offer, moving the delivery and writing the history entry happen in one transaction, so all three are saved or none are.

## 8. Privacy decisions

- A rider sees the recipient's name and phone only after accepting.
- History notes are customer-safe: they never name the rider.
- Riders can only see and answer their own offers. Anyone else gets a 404, which does not reveal that the offer exists.
- Admins see the rider's name, vehicle and distance, not raw coordinates.

## 9. Files added or changed

| File | Change |
|---|---|
| `server/prisma/schema.prisma` | Added `Assignment.expiresAt` |
| `server/prisma/migrations/..._add_offer_expiry_and_guards/` | New migration with custom SQL |
| `server/src/config/assignment.js` | Added `offerTimeoutSeconds` |
| `server/src/utils/deliveryStatus.js` and `.test.js` | New |
| `server/src/services/assignment.service.js` | New |
| `server/src/validators/assignment.validators.js` | New |
| `server/src/controllers/assignment.controller.js` | New |
| `server/src/routes/assignment.routes.js` | New |
| `server/src/routes/admin.routes.js`, `rider.routes.js`, `app.js` | New routes mounted |
| `server/src/services/rider.service.js` | Cannot go offline while holding a job |
| `server/scripts/raceTest.js` | Fires 3 simultaneous assign requests (dev only) |

## 10. Testing

### Unit tests (`npm test`)

21 tests in total (4 distance, 10 matching rules, 7 status guard). The status tests check the normal journey, that skipping steps is blocked, that a declined or expired offer returns to `PENDING`, that finished statuses cannot move, and that bad moves throw a 409.

### Postman scenarios

| Scenario | Expected |
|---|---|
| Admin assigns a SMALL delivery | 201, offer to the closest eligible rider, with `expiresAt` |
| Assign the same delivery again | 409 |
| Rider lists offers | Offer visible, recipient details hidden |
| Another rider lists offers | Empty list |
| Another rider answers the offer | 404 |
| Invalid action | 422 |
| Rider rejects | 200, delivery back to `PENDING`, history updated |
| Candidates after a reject | The rider is excluded with `ALREADY_OFFERED_THIS_DELIVERY` |
| Assign again | Offer goes to the next rider |
| Rider accepts | 200, recipient details now visible |
| Answer twice | 409 |
| Rider tries to go offline while holding a job | 409 |
| Customer or admin tokens on rider routes | 403 |

### Expiry test

Set an offer's `expiresAt` to the past in Prisma Studio. When the rider lists offers, the offer disappears, the delivery is back to `PENDING`, and the history says the offer expired.

### Race test (`npm run race:test -- <deliveryId>`)

Three simultaneous assign requests for the same delivery: one succeeds (201) and two are refused (409).

## 11. Known limitations

- Offers are made by an admin. Automatic dispatch to the next rider is a later feature.
- Expiry is lazy. A background job will replace it.
- Riders are not notified. Real-time delivery of offers will use Socket.IO.
- Admins cannot override eligibility yet (manual intervention).
- Matching and claiming are two separate steps, made safe by the compare-and-set and the database indexes.

## 12. Next: Day 17

The delivery journey: the rider moves a delivery through `PICKED_UP`, `IN_TRANSIT` and `DELIVERED` (or `FAILED`), validated by the status guard and recorded in the history, plus a status-based tracking endpoint for customers.