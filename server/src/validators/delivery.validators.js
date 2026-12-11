// File: server/src/validators/delivery.validators.js
// Rules for what a "create delivery" request must look like.
// Anything not listed here (like "status" or "customerId") is silently dropped.

import { z } from "zod";

// Phone numbers: digits, spaces, dashes, and an optional + at the start
const phone = z
  .string()
  .trim()
  .min(7, "Phone number is too short")
  .max(20, "Phone number is too long")
  .regex(/^\+?[0-9\s-]+$/, "Phone number can only contain digits, spaces, dashes and an optional leading +");

// One place (used for both the pickup and the destination)
const locationSchema = z
  .object({
    address: z.string().trim().min(5, "Address is too short").max(255, "Address is too long"),
    city: z.string().trim().min(2, "City is too short").max(100),
    state: z.string().trim().min(2, "State is too short").max(100),
    // Coordinates are optional for now (maps come later), but must be real if sent
    latitude: z.number().min(-90).max(90).optional(),
    longitude: z.number().min(-180).max(180).optional()
  })
  // A latitude without a longitude (or the other way round) is useless, so reject it
  .refine((place) => (place.latitude === undefined) === (place.longitude === undefined), {
    message: "Send both latitude and longitude, or neither",
    path: ["latitude"]
  });

export const createDeliverySchema = z.object({
  recipientName: z.string().trim().min(2, "Recipient name is too short").max(100),
  recipientPhone: phone,
  packageDescription: z.string().trim().max(500, "Description is too long").optional(),
  // If the sender doesn't say, we treat it as a small package
  packageSize: z.enum(["SMALL", "MEDIUM", "LARGE", "EXTRA_LARGE"]).default("SMALL"),
  pickup: locationSchema,
  destination: locationSchema
});