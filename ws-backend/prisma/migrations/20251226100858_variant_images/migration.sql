/*
  Warnings:

  - You are about to drop the column `colorId` on the `Product` table. All the data in the column will be lost.
  - You are about to drop the column `images` on the `Product` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."Product" DROP CONSTRAINT "Product_colorId_fkey";

-- AlterTable
ALTER TABLE "public"."Product" DROP COLUMN "colorId",
DROP COLUMN "images";

-- AlterTable
ALTER TABLE "public"."ProductVariant" ADD COLUMN     "images" JSONB;
