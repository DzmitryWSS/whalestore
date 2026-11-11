-- CreateEnum
CREATE TYPE "public"."LeadType" AS ENUM ('ORDER', 'TRADE', 'QUICK', 'QA', 'SPECIAL', 'REPAIR', 'HELP', 'PICKER', 'CHAT', 'OTHER');

-- CreateEnum
CREATE TYPE "public"."LeadStatus" AS ENUM ('NEW', 'IN_WORK', 'DONE', 'CANCELED', 'SPAM');

-- CreateEnum
CREATE TYPE "public"."LeadTgStatus" AS ENUM ('PENDING', 'SENT', 'FAILED');

-- CreateTable
CREATE TABLE "public"."Lead" (
    "id" TEXT NOT NULL,
    "type" "public"."LeadType" NOT NULL,
    "status" "public"."LeadStatus" NOT NULL DEFAULT 'NEW',
    "name" TEXT,
    "phone" TEXT,
    "email" TEXT,
    "source" TEXT,
    "consent" BOOLEAN NOT NULL DEFAULT false,
    "totalSum" INTEGER,
    "rows" JSONB NOT NULL,
    "payload" JSONB,
    "ip" TEXT,
    "tgStatus" "public"."LeadTgStatus" NOT NULL DEFAULT 'PENDING',
    "tgMessageId" INTEGER,
    "tgError" TEXT,
    "tgSentAt" TIMESTAMP(3),
    "takenBy" TEXT,
    "managerNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Lead_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Lead_type_createdAt_idx" ON "public"."Lead"("type", "createdAt");

-- CreateIndex
CREATE INDEX "Lead_status_createdAt_idx" ON "public"."Lead"("status", "createdAt");

-- CreateIndex
CREATE INDEX "Lead_phone_idx" ON "public"."Lead"("phone");
