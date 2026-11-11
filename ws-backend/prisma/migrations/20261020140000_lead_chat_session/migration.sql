-- AlterTable
ALTER TABLE "public"."Lead" ADD COLUMN     "chatSession" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Lead_chatSession_key" ON "public"."Lead"("chatSession");
