// File: server/src/validators/progress.validators.js
// Rules for a rider updating a delivery's progress.

import { z } from "zod";

export const updateProgressSchema = z
  .object({
    // The only statuses a rider may set. (CANCELLED and RETURNED are admin decisions.)
    status: z.enum(["PICKED_UP", "IN_TRANSIT", "DELIVERED", "FAILED"], {
      error: "status must be PICKED_UP, IN_TRANSIT, DELIVERED or FAILED"
    }),
    // An optional note for the company (customers never see it)
    note: z.string().trim().min(3, "Note is too short").max(200, "Note is too long").optional()
  })
  // If a delivery fails, we need to know why
  .refine((data) => data.status !== "FAILED" || Boolean(data.note), {
    message: "A reason is required when a delivery fails",
    path: ["note"]
  });