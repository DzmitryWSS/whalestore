-- AlterTable
ALTER TABLE "public"."Category" ADD COLUMN     "allLabel" TEXT,
ADD COLUMN     "hidden" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "order" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "public"."Product" ADD COLUMN     "subgroupId" INTEGER;

-- CreateTable
CREATE TABLE "public"."Subgroup" (
    "id" SERIAL NOT NULL,
    "categoryId" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "hidden" BOOLEAN NOT NULL DEFAULT false,
    "keywords" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Subgroup_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."SlugRedirect" (
    "id" SERIAL NOT NULL,
    "from" TEXT NOT NULL,
    "to" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SlugRedirect_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Subgroup_categoryId_idx" ON "public"."Subgroup"("categoryId");

-- CreateIndex
CREATE UNIQUE INDEX "Subgroup_categoryId_slug_key" ON "public"."Subgroup"("categoryId", "slug");

-- CreateIndex
CREATE UNIQUE INDEX "SlugRedirect_from_key" ON "public"."SlugRedirect"("from");

-- CreateIndex
CREATE INDEX "Product_subgroupId_idx" ON "public"."Product"("subgroupId");

-- AddForeignKey
ALTER TABLE "public"."Subgroup" ADD CONSTRAINT "Subgroup_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "public"."Category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Product" ADD CONSTRAINT "Product_subgroupId_fkey" FOREIGN KEY ("subgroupId") REFERENCES "public"."Subgroup"("id") ON DELETE SET NULL ON UPDATE CASCADE;
