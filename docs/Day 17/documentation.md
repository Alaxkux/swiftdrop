# Day 17 — Delivery Journey and Status Tracking

**Date:** 14 December 2026
**Project:** SwiftDrop
**Stage:** Implementation — Backend (Delivery Progress and Tracking)

---

## 1. Goal

Let the rider carry an accepted delivery through to the door, and let customers (and anyone holding a tracking number) follow it safely.

## 2. What was built

- Rider progress updates: `PICKED_UP`, `IN_TRANSIT`, `DELIVERED`, `FAILED`.
- Customer-friendly status labels and a clean public timeline.
- Public tracking by tracking number (no login, rate limited).
- Owner tracking for customers and businesses.
- No database change, so no migration.

## 3. API endpoints

| Method | Route | Access | Purpose |
|---|---|---|---|
| PATCH | `/api/v1/rider/deliveries/:id/status` | RIDER | Body `{ "status": "PICKED_UP" \| "IN_TRANSIT" \| "DELIVERED" \| "FAILED", "note": "..." }`. A note is required for `FAILED` |
| GET | `/api/v1/track/:trackingNumber` | Public | Status, label, cities and a timeline. Rate limited to 100 per 15 minutes per IP |
| GET | `/api/v1/deliveries/:id/tracking` | CUSTOMER, BUSINESS (owner only) | The same view plus recipient name and full pickup and destination addresses |

### Errors

| Status | When |
|---|---|
| 401 / 403 | Not logged in / wrong role |
| 404 | Delivery or tracking number not found; the rider does not hold an accepted assignment for it; the delivery belongs to someone else |
| 409 | Invalid status move (checked by the transition guard); the status changed while the request was running |
| 422 | Invalid status value, or `FAILED` without a note |
| 429 | Too many public tracking requests |

## 4. Rules

1. Only the rider holding an `ACCEPTED` assignment for the delivery can move it. Anyone else gets a 404.
2. Every move is validated by the transition guard from Day 16. Skipping steps returns 409.
3. The status change and its history entry are saved in one transaction.
4. The status update is a compare-and-set (`updateMany` with the current status in the `where`), so a double tap can only succeed once.
5. Riders can set only `PICKED_UP`, `IN_TRANSIT`, `DELIVERED` and `FAILED`.

## 5. Privacy decisions

- The customer timeline is built only from fixed labels (for example "On the way"). Rider notes are never copied, because free text can contain private information.
- Offers that were declined or expired do not appear in the customer timeline.
- The public view shows only the tracking number, status, label, pickup and destination city names, last-updated time and the timeline. It never shows names, phone numbers, street addresses or rider details, and those fields are never even loaded from the database.
- Tracking numbers that do not match the expected format are rejected without a database lookup, and a missing number and a badly formed number give the same 404 message.
- Public lookups are rate limited to make guessing tracking numbers pointless.

## 6. Customer-facing labels

| Status | Label |
|---|---|
| PENDING / ASSIGNED | Looking for a rider |
| ACCEPTED | Rider assigned |
| PICKED_UP | Package picked up |
| IN_TRANSIT | On the way |
| DELIVERED | Delivered |
| FAILED | Delivery attempt failed |
| RETURNED | Returned to sender |
| CANCELLED | Cancelled |

The first timeline entry is shown as "Delivery request received".

## 7. Files added or changed

| File | Purpose |
|---|---|
| `server/src/utils/publicStatus.js` and `.test.js` | Labels and public timeline |
| `server/src/validators/progress.validators.js` | Rules for progress updates |
| `server/src/services/progress.service.js` | Moves a delivery along its journey |
| `server/src/controllers/progress.controller.js` | Progress controller |
| `server/src/services/tracking.service.js` | Public and owner tracking views |
| `server/src/controllers/tracking.controller.js` | Tracking controller |
| `server/src/routes/tracking.routes.js` | Public route |
| `server/src/middleware/rateLimiter.js` | Added `trackingLimiter` |
| `server/src/routes/delivery.routes.js`, `rider.routes.js`, `app.js` | New routes mounted |

## 8. Testing

- Unit tests: 25 in total (4 distance, 10 matching rules, 7 status guard, 4 public timeline).
- Postman scenarios: public tracking without a token; skipping a step (409); the full journey `PICKED_UP`, `IN_TRANSIT`, `DELIVERED` (200); another rider (404); repeating a step (409); invalid status (422); `FAILED` without a note (422); another customer's delivery (404); malformed and unknown tracking numbers (404, same message); customer token on the rider route (403); finished delivery no longer in the rider's list; rider can go offline once free.
- Failure path: a `FAILED` delivery with a note. The public view shows "Delivery attempt failed" and never the note, while the note remains in `DeliveryStatusHistory`.
- Rate limit: temporarily lowering the limit produced a 429.

## 9. Known limitations

- No proof of delivery (photo or confirmation code) and no location check, so a rider can mark a delivery as delivered from anywhere.
- Tracking is status-based only. Live GPS will use Socket.IO.
- A failed delivery cannot yet be returned or cancelled by an admin. That is Day 18.
- No notifications yet.
- Public tracking shows city names, so tracking numbers should still be treated as semi-private.

## 10. Next: Day 18

Admin operations: a filterable delivery list, delivery detail, cancel, mark returned, and manual reassignment.