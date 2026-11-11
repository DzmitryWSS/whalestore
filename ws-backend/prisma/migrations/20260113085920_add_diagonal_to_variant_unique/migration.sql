/*
  Warnings:

  - A unique constraint covering the columns `[productId,memoryId,colorId,diagonal,size]` on the table `ProductVariant` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "public"."ProductVariant_productId_memoryId_colorId_key";

-- CreateIndex
CREATE UNIQUE INDEX "ProductVariant_productId_memoryId_colorId_diagonal_size_key" ON "public"."ProductVariant"("productId", "memoryId", "colorId", "diagonal", "size");
