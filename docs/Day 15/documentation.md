# Day 15: Rider matching engine

## What I built today

### 1. Package size on deliveries
A delivery now has a `packageSize` (`SMALL`, `MEDIUM`, `LARGE` or `EXTRA_LARGE`). I added it with a Prisma migration (`add_package_size`) and the create-delivery validator now accepts it. The size decides which kinds of vehicle can carry the parcel.

### 2. The candidates endpoint
`GET /api/v1/admin/deliveries/:id/candidates` is an admin-only route. For one `PENDING` delivery, it answers: "which riders could pick this up, and why were the others ruled out?" It returns:
- `candidates`: the riders who passed every rule, ranked nearest first
- `excluded`: every other rider, each with the reasons they were ruled out
- `rules`: the current limits, so the answer explains itself

It only suggests riders. It does **not** assign anyone yet. That comes next.

### 3. The eligibility rules
A rider is only a candidate if all of these are true:
- **Available:** the rider is online (`NOT_AVAILABLE` otherwise).
- **Has a location:** the rider has shared a location (`NO_LOCATION` otherwise).
- **Fresh location:** the last location is no older than 10 minutes (`LOCATION_TOO_OLD` otherwise).
- **Close enough:** the rider is within 15 km of the pickup (`TOO_FAR` otherwise).
- **Right vehicle:** the vehicle suits the package size (`VEHICLE_NOT_SUITABLE` otherwise). A bicycle only fits small packages, a car handles large ones, and we have no van or truck yet, so nobody qualifies for `EXTRA_LARGE`.
- **Not busy:** the rider is under the active job limit, currently 1.

A rider can break several rules at once, so `excluded` lists every reason, not just the first one.

### 4. Why not just pick the closest rider?
Sorting only by distance would send a bicycle to carry a sofa, or pick a rider who went offline an hour ago. Eligibility first, ranking second: first remove riders who can't do the job, then sort whoever is left by distance.

## Design decisions
- **The rules live in one config file** (`server/src/config/assignment.js`). To change a limit, such as the maximum pickup distance, I edit one number and don't touch any logic.
- **The rules are pure functions** in `matching.rules.js`, separate from the database code. That makes them easy to unit test.
- **Distance is a straight line** between two coordinates (`server/src/utils/geo.js`), not a road route. That is good enough for now, but a rider 2 km away across water could actually be slower than one 3 km away on the same road.

## How I tested it
- **Unit tests** with Node's built-in test runner (`npm test`) for the distance function and the matching rules.
- **Postman:** seeded a set of test riders (near, mid, far, bicycle, offline, stale, no location) and called the candidates endpoint for deliveries of each package size.
- Checked the failure cases: a delivery with no pickup coordinates (`422`), a bad id (`404`), a customer token (`403`), no token (`401`) and a delivery that is not `PENDING` (`409`).
- Saw the freshness rule at work: once the seeded locations were older than 10 minutes, every rider showed `LOCATION_TOO_OLD` and the candidate list came back empty.

## Files added or changed
- `server/prisma/schema.prisma` and the `add_package_size` migration
- `server/src/config/assignment.js`
- `server/src/utils/geo.js` and `geo.test.js`
- `server/src/services/matching.rules.js` and `matching.rules.test.js`
- the admin delivery routes and controller (candidates endpoint)
- `server/src/validators/delivery.validators.js` (accepts `packageSize`)

## Still to do
- Actually assign a rider to a delivery.
- Handle two deliveries picking the same rider at the same moment (a race condition).
- Use road distance instead of a straight line.
- Add `?limit=3` to return only the top candidates.