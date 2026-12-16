// File: server/src/app.js
// This file builds the Express app: its security settings, middleware and routes.

import express from "express";
import cors from "cors";
import helmet from "helmet";
// The shared database connection we created in config/db.js
import prisma from "./config/db.js";
import authRoutes from "./routes/auth.routes.js";
import customerRoutes from "./routes/customer.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import deliveryRoutes from "./routes/delivery.routes.js";
import riderRoutes from "./routes/rider.routes.js";
import assignmentRoutes from "./routes/assignment.routes.js";
import trackingRoutes from "./routes/tracking.routes.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";

const app = express();

// Adds safe HTTP headers to every response
app.use(helmet());

// Only allow our React frontend (CLIENT_URL) to call this API from a browser
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173"
}));

// Lets the server read JSON sent in request bodies
app.use(express.json());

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

// Delivery routes: /api/v1/deliveries (and /:id/tracking)
app.use("/api/v1/deliveries", deliveryRoutes);

// Rider-only routes: /api/v1/rider/profile, /availability, /location, /assignments, /deliveries/:id/status
app.use("/api/v1/rider", riderRoutes);

// Rider answers an offer: /api/v1/assignments/:id/respond
app.use("/api/v1/assignments", assignmentRoutes);

// PUBLIC tracking by tracking number: /api/v1/track/:trackingNumber
app.use("/api/v1/track", trackingRoutes);

// These two MUST stay at the very bottom, after all routes
app.use(notFound);
app.use(errorHandler);

export default app;