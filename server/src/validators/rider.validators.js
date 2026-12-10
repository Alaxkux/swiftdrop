// File: server/src/validators/rider.validators.js
// Rules for the three rider requests: update profile, set availability, share location.
// Anything not listed here is silently dropped by Zod.

import { z } from "zod";

// Same phone rule we use for customers: digits, spaces, dashes and an optional leading +
const phone = z
  .string()
  .trim()
  .min(7, "Phone number is too short")
  .max(20, "Phone number is too long")
  .regex(/^\+?[0-9\s-]+$/, "Phone number can only contain digits, spaces, dashes and an optional leading +");

export const updateRiderProfileSchema = z
  .object({
    phone: phone.optional(),
    // Must be one of the vehicle types our database knows about
    vehicleType: z.enum(["BICYCLE", "MOTORCYCLE", "CAR", "VAN", "TRUCK"]).optional(),
    // Stored in capitals so "lag 123 ab" and "LAG 123 AB" are the same
    vehicleNumber: z
      .string()
      .trim()
      .min(2, "Vehicle number is too short")
      .max(20, "Vehicle number is too long")
      .transform((value) => value.toUpperCase())
      .optional()
  })
  // isAvailable is NOT here on purpose: it has its own route and its own rules.
  // So a body like {"isAvailable": true} ends up empty and is rejected below.
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update (phone, vehicleType or vehicleNumber)"
  });

export const availabilitySchema = z.object({
  // z.boolean() accepts only true or false, so "yes" or 1 are rejected
  isAvailable: z.boolean({ error: "isAvailable must be true or false" })
});

export const locationSchema = z.object({
  // Real-world limits: latitude -90..90, longitude -180..180
  latitude: z.number({ error: "latitude must be a number" }).min(-90).max(90),
  longitude: z.number({ error: "longitude must be a number" }).min(-180).max(180)
});