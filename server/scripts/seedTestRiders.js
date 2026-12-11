// File: server/scripts/seedTestRiders.js
// Run with:  npm run seed:riders
// Creates (or refreshes) 7 TEST riders around Lagos, each in a different situation.
// Run it again any time to refresh their "last seen" times, because locations
// older than 10 minutes count as stale!
// DEV ONLY: it refuses to run in production.

import "dotenv/config";
import bcrypt from "bcryptjs";
import prisma from "../src/config/db.js";

if (process.env.NODE_ENV === "production") {
  console.error("Refusing to seed test data in production.");
  process.exit(1);
}

// The delivery pickup we test with is Ikeja: 6.6018, 3.3515
const minutesAgo = (m) => new Date(Date.now() - m * 60000);

const RIDERS = [
  // Eligible for small packages, ranked by distance
  { name: "Seed Rider Near",    email: "near@seed.test",    vehicleType: "MOTORCYCLE", vehicleNumber: "SEED 001 AA", isAvailable: true,  lat: 6.6050, lng: 3.3560, seen: minutesAgo(1) },
  { name: "Seed Rider Mid",     email: "mid@seed.test",     vehicleType: "CAR",        vehicleNumber: "SEED 002 AA", isAvailable: true,  lat: 6.5300, lng: 3.3400, seen: minutesAgo(1) },
  { name: "Seed Rider Bicycle", email: "bicycle@seed.test", vehicleType: "BICYCLE",    vehicleNumber: "SEED 003 AA", isAvailable: true,  lat: 6.6030, lng: 3.3530, seen: minutesAgo(1) },
  // Each of these should be excluded, for a different reason
  { name: "Seed Rider Far",     email: "far@seed.test",     vehicleType: "MOTORCYCLE", vehicleNumber: "SEED 004 AA", isAvailable: true,  lat: 6.4474, lng: 3.4700, seen: minutesAgo(1) },
  { name: "Seed Rider Offline", email: "offline@seed.test", vehicleType: "MOTORCYCLE", vehicleNumber: "SEED 005 AA", isAvailable: false, lat: 6.6040, lng: 3.3540, seen: minutesAgo(1) },
  { name: "Seed Rider Stale",   email: "stale@seed.test",   vehicleType: "MOTORCYCLE", vehicleNumber: "SEED 006 AA", isAvailable: true,  lat: 6.6040, lng: 3.3540, seen: minutesAgo(120) },
  { name: "Seed Rider NoPin",   email: "nopin@seed.test",   vehicleType: "MOTORCYCLE", vehicleNumber: "SEED 007 AA", isAvailable: true,  lat: null,   lng: null,   seen: null }
];

async function main() {
  // One shared test password (these accounts are for local testing only)
  const passwordHash = await bcrypt.hash("Test1234", 10);

  for (const rider of RIDERS) {
    const profileData = {
      phone: "08000000000",
      vehicleType: rider.vehicleType,
      vehicleNumber: rider.vehicleNumber,
      isAvailable: rider.isAvailable,
      lastLatitude: rider.lat,
      lastLongitude: rider.lng,
      lastLocationAt: rider.seen
    };

    // upsert = create if missing, otherwise update. So running this twice is safe.
    await prisma.user.upsert({
      where: { email: rider.email },
      create: {
        name: rider.name,
        email: rider.email,
        passwordHash,
        role: "RIDER",
        riderProfile: { create: profileData }
      },
      update: { isActive: true, riderProfile: { update: profileData } }
    });

    console.log(`Ready: ${rider.name}`);
  }
}

main()
  .catch((error) => {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());