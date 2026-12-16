// File: server/src/validators/adminDelivery.validators.js
// Rules for the admin delivery requests.

import { z } from "zod";

// Admin actions must explain themselves. The reason is saved in the delivery's history.
const reason = z.string().trim().min(3, "Reason is too short").max(200, "Reason is too long");

// Filters for the delivery list (these arrive in the URL, e.g. ?status=PENDING&page=2)
export const listDeliveriesQuerySchema = z.object({
  status: z
    .enum(["PENDING", "ASSIGNED", "ACCEPTED", "PICKED_UP", "IN_TRANSIT", "DELIVERED", "FAILED", "CANCELLED", "RETURNED"])
    .optional(),
  // Search text for the tracking number
  q: z.string().trim().max(40, "Search text is too long").optional(),
  // z.coerce turns the text "2" from the URL into the number 2
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20)
});

export const cancelSchema = z.object({ reason });

export const releaseSchema = z.object({ reason });

// reassign: a reason is required, and the admin may choose which rider (otherwise the best one is used)
export const reassignSchema = z.object({
  reason,
  riderId: z.uuid({ error: "riderId must be a valid id" }).optional()
});

// The note is optional, and the whole body may also be left out
export const returnSchema = z
  .object({
    note: z.string().trim().min(3, "Note is too short").max(200, "Note is too long").optional()
  })
  .optional();