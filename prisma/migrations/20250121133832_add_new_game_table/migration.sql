-- CreateTable
CREATE TABLE "user_gameinfos" (
    "id" SERIAL NOT NULL,
    "tgId" BIGINT NOT NULL,
    "dash_level" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "user_gameinfos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "game_tgid_key" ON "user_gameinfos"("tgId");
