// File: server/src/app.js
// This file builds the Express app: its security settings, middleware and routes.

import express from "express";
import cors from "cors";
import helmet from "helmet";
// The shared database connection we created in config/db.js
import prisma from "./config/db.js";
import { buildCorsOptions, parseOrigins } from "./config/cors.js";
import authRoutes from "./routes/auth.routes.js";
import customerRoutes from "./routes/customer.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import deliveryRoutes from "./routes/delivery.routes.js";
import riderRoutes from "./routes/rider.routes.js";
import assignmentRoutes from "./routes/assignment.routes.js";
import trackingRoutes from "./routes/tracking.routes.js";
import paymentRoutes from "./routes/payment.routes.js";
import { webhook as paymentWebhook } from "./controllers/payment.controller.js";
import { requestLogger } from "./middleware/requestLogger.js";
import { apiLimiter } from "./middleware/apiLimiter.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";

const app = express();

// Behind a proxy (when deployed) every visitor looks like the proxy's address, which would make
// the rate limits count everyone together. TRUST_PROXY=1 tells Express to read the real address.
// Leave it unset when running locally.
if (process.env.TRUST_PROXY) {
  app.set("trust proxy", Number(process.env.TRUST_PROXY));
}

// Log first, so even refused requests are recorded
app.use(requestLogger);

// Adds safe HTTP headers to every response (and hides which software we run)
app.use(helmet());

// Only the websites we list (CLIENT_URL, comma separated) may call the API from a browser
app.use(cors(buildCorsOptions(parseOrigins(process.env.CLIENT_URL))));

// The Paystack webhook MUST come BEFORE express.json(). Its signature covers the exact raw bytes,
// so this route reads the body as raw bytes and leaves it unparsed.
app.post("/api/v1/payments/webhook", express.raw({ type: "*/*", limit: "100kb" }), paymentWebhook);

// Read JSON bodies, but refuse anything over 10 KB (our biggest real request is well under 2 KB)
app.use(express.json({ limit: "10kb" }));

// A ceiling on requests per visitor for everything under /api
app.use("/api", apiLimiter);

// Simple check: is the API itself running?
app.get("/api/v1/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "SwiftDrop API is running",
    timestamp: new Date().toISOString()
  });
});

// Deeper check: can the API actually talk to the database?
app.get("/api/v1/db-health", async (req, res) => {
  try {
    // Runs the simplest possible query. If it works, the connection is good.
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      success: true,
      message: "SwiftDrop database connection successful"
    });
  } catch (error) {
    // Log the real error for us, but send the user a safe, generic message
    console.error("Database connection failed:", error);

    res.status(500).json({
      success: false,
      message: "Database connection failed"
    });
  }
});

// Account routes: /api/v1/auth/register, /login, /me
app.use("/api/v1/auth", authRoutes);

// Customer-only routes: /api/v1/customers/me
app.use("/api/v1/customers", customerRoutes);

// Admin-only routes: /api/v1/admin/...
app.use("/api/v1/admin", adminRoutes);

// Delivery routes: /api/v1/deliveries (and /:id/tracking, /:id/rider-location)
app.use("/api/v1/deliveries", deliveryRoutes);

// Rider-only routes: /api/v1/rider/...
app.use("/api/v1/rider", riderRoutes);

// Rider answers an offer: /api/v1/assignments/:id/respond
app.use("/api/v1/assignments", assignmentRoutes);

// PUBLIC tracking by tracking number: /api/v1/track/:trackingNumber
app.use("/api/v1/track", trackingRoutes);

// Payments for customers and businesses: /api/v1/payments/initialize, /verify/:reference, /delivery/:id
app.use("/api/v1/payments", paymentRoutes);

// These two MUST stay at the very bottom, after all routes
app.use(notFound);
app.use(errorHandler);

export default app;