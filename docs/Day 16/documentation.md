# Day 16: Assignments (offer, accept and reject)

## What I built today

Day 15 answered "who *could* carry this parcel?". Today the system acts on that answer: an admin offers the delivery to the best rider, and the rider accepts or rejects it. The word for this is an **offer, not an order**: the rider chooses, and the offer expires if they don't answer in time.

### 1. Offering a delivery
`POST /api/v1/admin/deliveries/:id/assign` (admin only) runs the Day 15 matching rules, picks the closest eligible rider and creates an assignment for them.
- The assignment starts as `PENDING` with an `expiresAt` set 2 minutes ahead.
- The delivery moves from `PENDING` to `ASSIGNED`, and a status history entry is written.
- Only a `PENDING` delivery can be assigned. If it is already assigned, the server replies `409`, so one delivery can't have two live offers.
- If no rider is eligible, there is nobody to offer it to, and the admin is told so.

### 2. The rider's inbox
`GET /api/v1/rider/assignments` (rider only) lists the rider's own offers.
- Each offer shows the pickup and destination addresses.
- **The recipient's name and phone are hidden** until the rider accepts. A rider who has not committed to the job doesn't need to see a stranger's contact details.
- A rider only ever sees their own offers.

### 3. Responding to an offer
`POST /api/v1/assignments/:id/respond` with `{"action": "ACCEPT"}` or `{"action": "REJECT"}` (rider only).
- **Accept:** the assignment becomes `ACCEPTED`, the status history gets an `ACCEPTED` entry, and the recipient's name and phone become visible to that rider.
- **Reject:** the assignment becomes `REJECTED` and the delivery goes back to `PENDING`, so the admin can offer it to the next rider. The history reads `PENDING`, `ASSIGNED`, `PENDING`.
- Any other action (for example `"MAYBE"`) is rejected with `422`.
- An offer can only be answered once. A second answer gets `409`.
- Answering someone else's offer gets `404`, not `403` (see the security decisions below).

### 4. No repeat offers
Once a rider has been offered a delivery, they are never offered the same one again. The candidates endpoint from Day 15 now excludes them with the reason `ALREADY_OFFERED_THIS_DELIVERY`. Without this rule, a rejected delivery would keep bouncing back to the same rider.

### 5. A rider can't vanish mid-job
`PATCH /api/v1/rider/availability` with `{"isAvailable": false}` is refused with `409` while the rider has an accepted delivery in progress. They have to finish the delivery first.

### 6. Status-transition guard
A delivery's status can only move along allowed paths (for example `PENDING` to `ASSIGNED`, and back to `PENDING` on a reject). Changes that skip steps or go backwards are refused. This protects the data from bugs in later features.

## The delivery's story so far

```
PENDING  -> ASSIGNED  (admin offers it to the closest eligible rider)
ASSIGNED -> PENDING   (the rider rejects, or the offer expires)
ASSIGNED -> ACCEPTED  (the rider accepts)
```

Every change is written to the delivery's status history, so the customer can read the whole story in order.

## Security decisions
- **Roles are enforced on every route.** Customers get `403` on the respond route, and an admin gets `403` on the rider inbox. No token gets `401`.
- **Not yours looks like not found.** When a rider answers an offer that belongs to someone else, the server replies `404`, the same as for an offer that doesn't exist. This stops strangers probing for real ids.
- **Identity comes from the token**, never from the request body. The rider is always the logged-in user.
- **Privacy by stage.** Contact details unlock only after accepting.
- **Offers expire** after 2 minutes, so a rider can't hold a delivery hostage by ignoring it.

## Design decisions
- The offer limit (2 minutes) and the matching rules live in the config file, so I can change them without touching logic.
- Offering, responding and the transition guard are kept in the service layer. Controllers only handle the request and response.
- Changes that must happen together (the assignment, the delivery status and the history entry) are saved together, so there are no half-finished states.

## How I tested it (Postman)
I used four tokens: admin, customer, and two seeded riders (Bicycle and Near). I seeded the riders right before starting, because locations go stale after 10 minutes, and worked quickly because each offer lasts 2 minutes.

- Admin assigned a delivery. The offer went to the Bicycle rider (the closest) with an `expiresAt` 2 minutes ahead.
- Assigning the same delivery again returned `409`.
- The Bicycle rider's inbox showed one `PENDING` offer with addresses and **no** recipient name or phone. The Near rider's inbox was empty.
- The Near rider answering Bicycle's offer got `404`.
- A bad action (`"MAYBE"`) got `422`.
- The Bicycle rider rejected: the status became `REJECTED` and the customer's history showed `PENDING`, `ASSIGNED`, `PENDING`.
- The candidates endpoint then excluded Bicycle with `ALREADY_OFFERED_THIS_DELIVERY`.
- Admin assigned again and the offer went to the Near rider.
- The Near rider accepted: the status became `ACCEPTED` and the recipient's name and phone were now visible.
- Answering a second time returned `409`, and the Near rider going unavailable mid-delivery returned `409`.
- The customer's history now ended with `ACCEPTED`.
- A customer token on the respond route got `403`, and an admin token on the rider inbox got `403`.

## Files added or changed
- `server/prisma/schema.prisma` and its migration (assignment fields such as status and `expiresAt`)
- the assignment service, controller and routes (admin assign, rider inbox, respond)
- the status-transition guard
- `server/src/app.js` (mounts the new routes)
- the matching rules (the `ALREADY_OFFERED_THIS_DELIVERY` exclusion)
- the rider availability service (the mid-delivery check)

## Lessons
- An offer needs a clock. Without an expiry, one silent rider could block a delivery forever.
- Eligibility first, ranking second still holds: a rejected rider is removed from the pool before anyone is ranked.
- Hiding data until a commitment is made is simple to build and worth doing early.

## Still to do
- The delivery journey: picked up, in transit, delivered.
- Customer tracking of the delivery's progress.
- Automatically offering the job to the next rider when an offer expires.
- Two admins assigning at the same moment (a race condition to harden).