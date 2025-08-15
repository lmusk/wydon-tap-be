/*
  Warnings:

  - You are about to drop the column `award` on the `tasks` table. All the data in the column will be lost.
  - You are about to drop the column `channelAddress` on the `tasks` table. All the data in the column will be lost.
  - You are about to drop the column `link` on the `tasks` table. All the data in the column will be lost.
  - Added the required column `category` to the `tasks` table without a default value. This is not possible if the table is not empty.
  - Added the required column `created_at` to the `tasks` table without a default value. This is not possible if the table is not empty.
  - Added the required column `image` to the `tasks` table without a default value. This is not possible if the table is not empty.
  - Added the required column `reward_type` to the `tasks` table without a default value. This is not possible if the table is not empty.
  - Added the required column `reward_value` to the `tasks` table without a default value. This is not possible if the table is not empty.
  - Added the required column `status` to the `tasks` table without a default value. This is not possible if the table is not empty.
  - Added the required column `task_id` to the `tasks` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "tasks" DROP COLUMN "award",
DROP COLUMN "channelAddress",
DROP COLUMN "link",
ADD COLUMN     "category" TEXT NOT NULL,
ADD COLUMN     "created_at" INTEGER NOT NULL,
ADD COLUMN     "end_date" INTEGER,
ADD COLUMN     "image" TEXT NOT NULL,
ADD COLUMN     "redirect_link" TEXT,
ADD COLUMN     "reward_type" TEXT NOT NULL,
ADD COLUMN     "reward_value" REAL NOT NULL,
ADD COLUMN     "start_date" INTEGER,
ADD COLUMN     "status" TEXT NOT NULL,
ADD COLUMN     "task_id" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "task_histories" (
    "id" SERIAL NOT NULL,
    "tg_id" BIGINT NOT NULL,
    "task_type" TEXT NOT NULL,
    "task_id" INTEGER NOT NULL,
    "task_status" TEXT NOT NULL,
    "created_at" INTEGER NOT NULL,

    CONSTRAINT "task_histories_pkey" PRIMARY KEY ("id")
);
