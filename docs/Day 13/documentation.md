# Day 13: Create and view deliveries

## What I built today

### 1. Create a delivery
`POST /api/v1/deliveries` lets a logged-in customer or business request a delivery. The request has the recipient's name and phone, an optional package description, a `pickup` place and a `destination` place. The server then saves:
- the delivery itself, with a generated tracking number (like `SD-2026...`) and the status `PENDING`
- two location rows (one `PICKUP`, one `DESTINATION`)
- the first status history entry: "Delivery request created"

All of this happens in **one database call**, so it works like a single all-or-nothing transaction. Either the delivery, both places and the first history entry are saved, or nothing is. There are no half-created deliveries.

### 2. List my deliveries
`GET /api/v1/deliveries?page=1&limit=20` returns one page of the user's own deliveries, newest first, together with `page`, `limit`, `total` and `totalPages`. The list uses a shorter view of each delivery than the "view one" endpoint does.

### 3. View one delivery
`GET /api/v1/deliveries/:id` returns the full delivery with its two locations and its status history, oldest entry first, so it reads like a diary.

## Rules the server enforces
- **The owner comes from the login token, never from the request.** A customer's deliveries are linked through their `CustomerProfile`, and a business's through their `BusinessProfile`. A customer can't attach a delivery to someone else.
- **The status always starts as `PENDING`.** If someone sends `"status":"DELIVERED"` or a `customerId` in the body, Zod drops those fields, so they are ignored.
- **Only customers and businesses** can use these routes. Everyone else gets `403`, and no token gets `401`.
- **Not found and "not yours" give the same `404`.** A customer asking for another customer's delivery gets "Delivery not found", so strangers can't probe for real ids. A badly formed id also gets `404`.

## Validation
Each place needs an address (5 to 255 characters), a city and a state. Latitude and longitude are optional because maps come later, but if one is sent, the other must be sent too, and both must be real coordinates. A missing destination, a bad phone number or a half-sent coordinate pair returns `422` with a list of problems.

## Tracking numbers
Each delivery gets a generated tracking number. In the unlikely case that two deliveries get the same one, the service retries up to 3 times, and only when the clash was on `trackingNumber`. Any other error goes to the normal error handler.

## Files added or changed
- `server/src/validators/delivery.validators.js`
- `server/src/services/delivery.service.js`
- `server/src/controllers/delivery.controller.js`
- `server/src/routes/delivery.routes.js`
- `server/src/app.js` (mounts `/api/v1/deliveries`)

## How I tested it (Postman)
- Created a delivery as a customer and got `201`, with a tracking number, status `PENDING`, 2 locations and 1 history entry.
- Sent `"status":"DELIVERED"` and a fake `customerId` and got `201` with the status still `PENDING`.
- Removed `destination`, sent a latitude without a longitude, and sent a bad phone number, and got `422` each time.
- Called the route with no token (`401`) and with an admin token (`403`).
- Listed deliveries (`200`, only my own, with pagination) and viewed one (`200`, with history).
- Viewed a delivery as a different customer and got `404`.
- Created a delivery as a business account.
- Checked Prisma Studio: one `Delivery` row, two `DeliveryLocation` rows and one `DeliveryStatusHistory` row per delivery.

## Still to do
- Filter the delivery list by status, for example `?status=PENDING`.
- Rider assignment and status updates.
- Maps and coordinates.