/*
  Warnings:

  - You are about to alter the column `amount` on the `fl_ticket_histories` table. The data in that column could be lost. The data in that column will be cast from `Decimal(255,2)` to `DoublePrecision`.

*/
-- AlterTable
ALTER TABLE "fl_ticket_histories" ALTER COLUMN "amount" SET DATA TYPE DOUBLE PRECISION;
