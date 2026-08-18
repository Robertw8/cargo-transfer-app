-- CreateEnum
CREATE TYPE "TripStatus" AS ENUM ('active', 'completed', 'expired', 'cancelled');

-- CreateTable
CREATE TABLE "Trip" (
    "id" TEXT NOT NULL,
    "publicToken" TEXT NOT NULL,
    "driverId" TEXT NOT NULL,
    "driverSecret" TEXT NOT NULL,
    "meetingLat" DOUBLE PRECISION NOT NULL,
    "meetingLng" DOUBLE PRECISION NOT NULL,
    "meetingAddress" TEXT,
    "driverLat" DOUBLE PRECISION,
    "driverLng" DOUBLE PRECISION,
    "etaMinutes" INTEGER,
    "distanceMeters" INTEGER,
    "status" "TripStatus" NOT NULL DEFAULT 'active',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "Trip_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Trip_publicToken_key" ON "Trip"("publicToken");

-- CreateIndex
CREATE INDEX "Trip_status_expiresAt_idx" ON "Trip"("status", "expiresAt");

-- CreateIndex
CREATE INDEX "Trip_driverId_idx" ON "Trip"("driverId");
