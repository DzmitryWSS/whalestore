/*
  Warnings:

  - Added the required column `image` to the `ServiceBrand` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."ServiceBrand" ADD COLUMN     "image" TEXT NOT NULL;
