-- CreateEnum
CREATE TYPE "PackageSize" AS ENUM ('SMALL', 'MEDIUM', 'LARGE', 'EXTRA_LARGE');

-- AlterTable
ALTER TABLE "Delivery" ADD COLUMN     "packageSize" "PackageSize" NOT NULL DEFAULT 'SMALL';
