-- AlterTable
ALTER TABLE "public"."ProductVariant" ADD COLUMN     "simTypeId" TEXT;

-- AddForeignKey
ALTER TABLE "public"."ProductVariant" ADD CONSTRAINT "ProductVariant_simTypeId_fkey" FOREIGN KEY ("simTypeId") REFERENCES "public"."SimType"("id") ON DELETE SET NULL ON UPDATE CASCADE;
