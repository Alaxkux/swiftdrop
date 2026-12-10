# Day 14 — Rider Profile, Availability and Last Known Location

**Date:** 10 December 2026
**Project:** SwiftDrop
**Stage:** Implementation — Backend (Riders)

---

## 1. Goal

Give riders their own profile, an "on shift" switch and a last-known location, so that tomorrow's automatic assignment engine has the data it needs: who is available, what they drive and where they are.

## 2. What was built

- Rider profile: view and update phone, vehicle type and vehicle number.
- Availability switch: a rider goes online or offline through a dedicated endpoint.
- Last known location: the rider's newest position and the time it was recorded.
- Validation for all three requests.
- Rider-only access using `requireAuth` and `requireRole("RIDER")`.

## 3. Database change

Migration: `add_rider_location`

Three optional columns were added to `RiderProfile`:

| Column | Type | Purpose |
|---|---|---|
| `lastLatitude` | Float? | Latitude of the rider's last known position |
| `lastLongitude` | Float? | Longitude of the rider's last known position |
| `lastLocationAt` | DateTime? | When that position was recorded (used later to judge freshness) |

The columns are optional, so existing rider rows were not affected (they simply have `null` until the rider shares a location).

## 4. API endpoints

All routes require `Authorization: Bearer <token>` and the `RIDER` role.

| Method | Route | Purpose | Success |
|---|---|---|---|
| GET | `/api/v1/rider/profile` | View my rider profile | 200 |
| PATCH | `/api/v1/rider/profile` | Update phone, vehicleType, vehicleNumber | 200 |
| PATCH | `/api/v1/rider/availability` | Go online or offline | 200 |
| POST | `/api/v1/rider/location` | Save my latest position | 200 |

### Request examples

Update profile:

```json
{ "phone": "08011112222", "vehicleType": "MOTORCYCLE", "vehicleNumber": "lag 123 ab" }
```

Set availability:

```json
{ "isAvailable": true }
```

Share location:

```json
{ "latitude": 6.6018, "longitude": 3.3515 }
```

### Error responses

| Status | When |
|---|---|
| 401 | No token, or an invalid or expired token |
| 403 | Logged in, but not a rider |
| 404 | Rider profile not found |
| 422 | Validation failed, or the business rule below was broken |

## 5. Business rules

1. **A rider cannot go online until their profile is complete.** Phone, vehicle type and vehicle number must all be set. Going offline is always allowed.
2. **Availability has its own endpoint.** `isAvailable` is not accepted by the profile update, so editing a profile can never put a rider on shift by accident.
3. **Vehicle numbers are stored in capitals**, so "lag 123 ab" and "LAG 123 AB" are the same vehicle.
4. **Only the latest location is stored.** Location history is a later feature.

## 6. Security and privacy decisions

- The rider is identified from the verified token, never from the URL or request body.
- The server sets the location timestamp (`new Date()`). A rider-supplied time could be faked to look "fresh".
- A rider's location is only returned to that rider. Access for customers and admins will come later through controlled tracking routes.
- Zod drops any field not listed in the schema, so extra fields in a request body are ignored.
- Latitude is limited to -90..90 and longitude to -180..180.

## 7. Files added or changed

| File | Change |
|---|---|
| `server/prisma/schema.prisma` | Added 3 fields to `RiderProfile` |
| `server/prisma/migrations/..._add_rider_location/` | New migration |
| `server/src/validators/rider.validators.js` | New |
| `server/src/services/rider.service.js` | New |
| `server/src/controllers/rider.controller.js` | New |
| `server/src/routes/rider.routes.js` | New |
| `server/src/app.js` | Mounted `/api/v1/rider` |

## 8. Testing (Postman)

Confirmed working:

- New rider profile starts empty with `isAvailable: false` (200).
- Going online with an incomplete profile is rejected (422).
- Profile update saves the data and stores the vehicle number in capitals (200).
- An invalid vehicle type is rejected (422).
- Location is saved and returned in the profile (200).
- A request with no token is rejected (401).
- Prisma Studio shows the rider row with location columns filled and `isAvailable` on.

Still to verify:

- A customer token on rider routes returns 403.
- `{"isAvailable": true}` sent to the profile route returns 422.
- `{"isAvailable": "yes"}` returns 422.
- An out-of-range latitude (for example 200) returns a clear 422 message.

## 9. Known limitations

- A rider can currently go offline while holding an active delivery. This will be blocked once assignments exist.
- Location is updated through REST. Live tracking will move to Socket.IO with throttling.
- No location history is kept yet, and any future history needs a retention rule because it is sensitive data.

## 10. Next: Day 15

The matching engine: calculate distance between a pickup point and each rider, find riders who are available with a fresh location and a compatible vehicle, and rank them by distance.