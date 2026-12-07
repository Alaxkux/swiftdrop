// File: server/src/validators/auth.validators.js
// Rules for what signup and login requests must look like.
// Zod also DROPS any extra fields (e.g. someone sending "isActive": false),
// so users can't sneak in values we didn't allow.

import { z } from "zod";

// Trim spaces, lowercase it, THEN check it's a valid email
const email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Enter a valid email address"));

// bcrypt only reads the first 72 characters, so we cap it there
const password = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(72, "Password must be 72 characters or fewer")
  .regex(/[A-Za-z]/, "Password must contain at least one letter")
  .regex(/\d/, "Password must contain at least one number");

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Name is too short").max(100),
    email,
    password,
    // ADMIN is deliberately NOT allowed here
    role: z.enum(["CUSTOMER", "RIDER", "BUSINESS"]).default("CUSTOMER"),
    phone: z.string().trim().min(7).max(20).optional(),
    businessName: z.string().trim().min(2).max(150).optional()
  })
  // Business accounts must have a business name
  .refine((data) => data.role !== "BUSINESS" || data.businessName, {
    message: "Business name is required for business accounts",
    path: ["businessName"]
  });

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Password is required")
});