// File: server/src/validators/assignment.validators.js
// Rules for the assignment requests.

import { z } from "zod";

// Admin: optionally choose a rider. The whole body may also be left out.
export const assignDeliverySchema = z
  .object({
    riderId: z.uuid({ error: "riderId must be a valid id" }).optional()
  })
  .optional();

// Rider: the only two possible answers
export const respondSchema = z.object({
  action: z.enum(["ACCEPT", "REJECT"], { error: "action must be ACCEPT or REJECT" })
});