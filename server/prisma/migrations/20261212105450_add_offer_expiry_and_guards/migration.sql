-- AlterTable
ALTER TABLE "Assignment" ADD COLUMN     "expiresAt" TIMESTAMP(3);

-- Safety net 1: a delivery can have at most ONE active offer (waiting or accepted) at a time.
-- Even if our code had a bug, the database itself refuses a second one.
CREATE UNIQUE INDEX "Assignment_one_active_per_delivery"
ON "Assignment" ("deliveryId")
WHERE "status" IN ('PENDING', 'ACCEPTED');

-- Safety net 2: a rider can have at most ONE offer waiting for an answer at a time.
CREATE UNIQUE INDEX "Assignment_one_pending_per_rider"
ON "Assignment" ("riderId")
WHERE "status" = 'PENDING';