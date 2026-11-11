/*
  Warnings:

  - You are about to drop the column `simTypeId` on the `Product` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."Product" DROP CONSTRAINT "Product_simTypeId_fkey";

-- AlterTable
ALTER TABLE "public"."Product" DROP COLUMN "simTypeId";

-- CreateTable
CREATE TABLE "public"."ProductVariantSimType" (
    "id" TEXT NOT NULL,
    "productVariantId" TEXT NOT NULL,
    "simTypeId" TEXT NOT NULL,

    CONSTRAINT "ProductVariantSimType_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "public"."ProductVariantSimType" ADD CONSTRAINT "ProductVariantSimType_productVariantId_fkey" FOREIGN KEY ("productVariantId") REFERENCES "public"."ProductVariant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ProductVariantSimType" ADD CONSTRAINT "ProductVariantSimType_simTypeId_fkey" FOREIGN KEY ("simTypeId") REFERENCES "public"."SimType"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
