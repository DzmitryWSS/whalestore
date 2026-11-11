-- AlterTable
ALTER TABLE "public"."UsedDevice" ADD COLUMN     "cost" INTEGER,
ADD COLUMN     "imei" TEXT,
ADD COLUMN     "serial" TEXT,
ADD COLUMN     "source" TEXT;
