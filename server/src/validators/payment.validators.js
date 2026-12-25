// File: server/src/validators/payment.validators.js
// Only a delivery id is accepted. Anything else in the request (like an "amount") is dropped by Zod.

import { z } from "zod";

export const initializeSchema = z.object({
  deliveryId: z.uuid({ error: "deliveryId must be a valid id" })
});