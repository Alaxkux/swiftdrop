// File: server/src/config/db.js
// Loads the values from .env so DATABASE_URL is available
import "dotenv/config";
import { PrismaClient } from "@prisma/client";

// One shared database client for the whole app.
// Creating many clients would open too many database connections.
const prisma = new PrismaClient();

export default prisma;