/*
  Warnings:

  - You are about to drop the column `hex` on the `Color` table. All the data in the column will be lost.
  - You are about to drop the column `color` on the `Product` table. All the data in the column will be lost.
  - You are about to drop the `ProductColor` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."ProductColor" DROP CONSTRAINT "ProductColor_colorId_fkey";

-- DropForeignKey
ALTER TABLE "public"."ProductColor" DROP CONSTRAINT "ProductColor_productId_fkey";

-- AlterTable
ALTER TABLE "public"."Color" DROP COLUMN "hex";

-- AlterTable
ALTER TABLE "public"."Product" DROP COLUMN "color",
ADD COLUMN     "colorId" INTEGER;

-- DropTable
DROP TABLE "public"."ProductColor";

-- AddForeignKey
ALTER TABLE "public"."Product" ADD CONSTRAINT "Product_colorId_fkey" FOREIGN KEY ("colorId") REFERENCES "public"."Color"("id") ON DELETE SET NULL ON UPDATE CASCADE;
