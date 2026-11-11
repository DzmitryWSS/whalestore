-- AlterTable
ALTER TABLE "public"."Product" ADD COLUMN     "simTypeId" TEXT;

-- CreateTable
CREATE TABLE "public"."SimType" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "SimType_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SimType_name_key" ON "public"."SimType"("name");

-- AddForeignKey
ALTER TABLE "public"."Product" ADD CONSTRAINT "Product_simTypeId_fkey" FOREIGN KEY ("simTypeId") REFERENCES "public"."SimType"("id") ON DELETE SET NULL ON UPDATE CASCADE;
