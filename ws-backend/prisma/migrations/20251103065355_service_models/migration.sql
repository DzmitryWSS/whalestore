-- CreateTable
CREATE TABLE "public"."ServiceBrand" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ServiceBrand_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."ServiceModel" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "serviceBrandId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ServiceModel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Service" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "laborOnly" INTEGER NOT NULL,
    "laborWithPart" INTEGER NOT NULL,
    "serviceModelId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Service_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "public"."ServiceModel" ADD CONSTRAINT "ServiceModel_serviceBrandId_fkey" FOREIGN KEY ("serviceBrandId") REFERENCES "public"."ServiceBrand"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Service" ADD CONSTRAINT "Service_serviceModelId_fkey" FOREIGN KEY ("serviceModelId") REFERENCES "public"."ServiceModel"("id") ON DELETE SET NULL ON UPDATE CASCADE;
