-- DropForeignKey
ALTER TABLE "public"."ProductVariantSimType" DROP CONSTRAINT "ProductVariantSimType_productVariantId_fkey";

-- AddForeignKey
ALTER TABLE "public"."ProductVariantSimType" ADD CONSTRAINT "ProductVariantSimType_productVariantId_fkey" FOREIGN KEY ("productVariantId") REFERENCES "public"."ProductVariant"("id") ON DELETE CASCADE ON UPDATE CASCADE;
