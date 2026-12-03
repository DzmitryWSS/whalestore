-- CreateTable
CREATE TABLE "public"."StaticAccessory" (
    "id" SERIAL NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "sub" TEXT NOT NULL,
    "brand" TEXT NOT NULL DEFAULT 'Apple',
    "price" INTEGER NOT NULL,
    "fits" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "colorName" TEXT NOT NULL DEFAULT '',
    "colorHex" TEXT NOT NULL DEFAULT '#E6E9EE',
    "isHit" BOOLEAN NOT NULL DEFAULT false,
    "description" TEXT NOT NULL DEFAULT '',
    "photos" JSONB NOT NULL DEFAULT '[]',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sort" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StaticAccessory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "StaticAccessory_slug_key" ON "public"."StaticAccessory"("slug");

-- CreateIndex
CREATE INDEX "StaticAccessory_isActive_sort_idx" ON "public"."StaticAccessory"("isActive", "sort");

-- CreateIndex
CREATE INDEX "StaticAccessory_sub_idx" ON "public"."StaticAccessory"("sub");
