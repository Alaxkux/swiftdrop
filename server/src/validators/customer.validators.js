// File: server/src/validators/customer.validators.js
// Rules for updating a customer profile.

import { z } from "zod";

export const updateCustomerProfileSchema = z
  .object({
    phone: z.string().trim().min(7, "Phone number is too short").max(20, "Phone number is too long").optional(),
    address: z.string().trim().min(5, "Address is too short").max(255, "Address is too long").optional()
  })
  // An update with nothing to update is a mistake, so we reject it
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update (phone or address)"
  });