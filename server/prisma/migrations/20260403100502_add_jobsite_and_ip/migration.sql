-- CreateEnum
CREATE TYPE "OvertimeConvertTo" AS ENUM ('COMPENSATORY_LEAVE', 'PAY');

-- AlterTable
ALTER TABLE "Attendance" ADD COLUMN     "isManual" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "jobSiteId" TEXT;

-- AlterTable
ALTER TABLE "OvertimeRequest" ADD COLUMN     "convertTo" "OvertimeConvertTo" NOT NULL DEFAULT 'COMPENSATORY_LEAVE',
ADD COLUMN     "hours" DOUBLE PRECISION NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "JobSite" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "radius" DOUBLE PRECISION NOT NULL DEFAULT 500,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "JobSite_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AllowedIPRange" (
    "id" TEXT NOT NULL,
    "ipPattern" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AllowedIPRange_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AllowedIPRange_ipPattern_key" ON "AllowedIPRange"("ipPattern");

-- AddForeignKey
ALTER TABLE "Attendance" ADD CONSTRAINT "Attendance_jobSiteId_fkey" FOREIGN KEY ("jobSiteId") REFERENCES "JobSite"("id") ON DELETE SET NULL ON UPDATE CASCADE;
