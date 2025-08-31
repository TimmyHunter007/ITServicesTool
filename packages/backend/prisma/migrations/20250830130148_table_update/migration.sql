/*
  Warnings:

  - A unique constraint covering the columns `[macAddress]` on the table `assets` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "assets" ADD COLUMN     "macAddress" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "assets_macAddress_key" ON "assets"("macAddress");
