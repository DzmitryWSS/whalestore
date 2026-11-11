-- CreateEnum
CREATE TYPE "public"."AdminRole" AS ENUM ('OWNER', 'MANAGER', 'CONTENT');

-- CreateEnum
CREATE TYPE "public"."PromoType" AS ENUM ('RUB', 'PCT');

-- CreateEnum
CREATE TYPE "public"."CampaignPlace" AS ENUM ('HERO', 'PROMO');

-- CreateEnum
CREATE TYPE "public"."ModerationStatus" AS ENUM ('PENDING', 'PUBLISHED', 'HIDDEN');

-- CreateEnum
CREATE TYPE "public"."WatchKind" AS ENUM ('STOCK', 'PRICE');

-- AlterEnum
ALTER TYPE "public"."LeadStatus" ADD VALUE 'WAITING';

-- AlterTable
ALTER TABLE "public"."Admin" ADD COLUMN     "active" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "name" TEXT,
ADD COLUMN     "role" "public"."AdminRole" NOT NULL DEFAULT 'OWNER';

-- AlterTable
ALTER TABLE "public"."Customer" ADD COLUMN     "note" TEXT;

-- AlterTable
ALTER TABLE "public"."Lead" ADD COLUMN     "assignee" TEXT;

-- CreateTable
CREATE TABLE "public"."LeadNote" (
    "id" TEXT NOT NULL,
    "leadId" TEXT NOT NULL,
    "user" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LeadNote_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."PointsLog" (
    "id" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "delta" INTEGER NOT NULL,
    "reason" TEXT NOT NULL,
    "user" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PointsLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."SiteSetting" (
    "key" TEXT NOT NULL,
    "value" JSONB NOT NULL,
    "updatedBy" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteSetting_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "public"."Promo" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "type" "public"."PromoType" NOT NULL DEFAULT 'RUB',
    "value" INTEGER NOT NULL,
    "minSum" INTEGER NOT NULL DEFAULT 0,
    "until" TIMESTAMP(3),
    "limit" INTEGER NOT NULL DEFAULT 0,
    "used" INTEGER NOT NULL DEFAULT 0,
    "on" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Promo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Certificate" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "nominal" INTEGER NOT NULL,
    "balance" INTEGER NOT NULL,
    "until" TIMESTAMP(3) NOT NULL,
    "buyer" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Certificate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Campaign" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "text" TEXT NOT NULL DEFAULT '',
    "link" TEXT NOT NULL DEFAULT '',
    "place" "public"."CampaignPlace" NOT NULL DEFAULT 'PROMO',
    "from" TIMESTAMP(3),
    "to" TIMESTAMP(3),
    "on" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Campaign_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Review" (
    "id" TEXT NOT NULL,
    "productName" TEXT NOT NULL,
    "productSlug" TEXT,
    "author" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "text" TEXT NOT NULL,
    "reply" TEXT NOT NULL DEFAULT '',
    "status" "public"."ModerationStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Review_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Question" (
    "id" TEXT NOT NULL,
    "productName" TEXT NOT NULL,
    "productSlug" TEXT,
    "question" TEXT NOT NULL,
    "answer" TEXT NOT NULL DEFAULT '',
    "status" "public"."ModerationStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Question_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."WatchSub" (
    "id" TEXT NOT NULL,
    "kind" "public"."WatchKind" NOT NULL,
    "productName" TEXT NOT NULL,
    "productSlug" TEXT,
    "variant" TEXT NOT NULL DEFAULT '',
    "phone" TEXT NOT NULL,
    "done" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WatchSub_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."UsedDevice" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "memory" TEXT NOT NULL DEFAULT '',
    "color" TEXT NOT NULL DEFAULT '',
    "hex" TEXT NOT NULL DEFAULT '#DDE2EA',
    "price" INTEGER NOT NULL,
    "condition" TEXT NOT NULL DEFAULT 'Хорошее',
    "battery" INTEGER NOT NULL DEFAULT 0,
    "kit" TEXT NOT NULL DEFAULT '',
    "warranty" TEXT NOT NULL DEFAULT '3 месяца',
    "inStock" BOOLEAN NOT NULL DEFAULT true,
    "note" TEXT NOT NULL DEFAULT '',
    "photos" JSONB NOT NULL DEFAULT '[]',
    "sort" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UsedDevice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."AuditLog" (
    "id" TEXT NOT NULL,
    "user" TEXT NOT NULL,
    "section" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LeadNote_leadId_idx" ON "public"."LeadNote"("leadId");

-- CreateIndex
CREATE INDEX "PointsLog_customerId_idx" ON "public"."PointsLog"("customerId");

-- CreateIndex
CREATE UNIQUE INDEX "Promo_code_key" ON "public"."Promo"("code");

-- CreateIndex
CREATE UNIQUE INDEX "Certificate_code_key" ON "public"."Certificate"("code");

-- CreateIndex
CREATE INDEX "Review_status_createdAt_idx" ON "public"."Review"("status", "createdAt");

-- CreateIndex
CREATE INDEX "Review_productSlug_idx" ON "public"."Review"("productSlug");

-- CreateIndex
CREATE INDEX "Question_status_createdAt_idx" ON "public"."Question"("status", "createdAt");

-- CreateIndex
CREATE INDEX "Question_productSlug_idx" ON "public"."Question"("productSlug");

-- CreateIndex
CREATE INDEX "WatchSub_done_createdAt_idx" ON "public"."WatchSub"("done", "createdAt");

-- CreateIndex
CREATE INDEX "AuditLog_createdAt_idx" ON "public"."AuditLog"("createdAt");

-- AddForeignKey
ALTER TABLE "public"."LeadNote" ADD CONSTRAINT "LeadNote_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "public"."Lead"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PointsLog" ADD CONSTRAINT "PointsLog_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "public"."Customer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

