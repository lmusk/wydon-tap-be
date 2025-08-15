-- CreateTable
CREATE TABLE "buyers" (
    "id" SERIAL NOT NULL,
    "chat_id" VARCHAR(255),
    "username" VARCHAR(255),

    CONSTRAINT "buyers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fl_admins" (
    "id" SERIAL NOT NULL,
    "chat_id" VARCHAR(255),
    "username" VARCHAR(255),

    CONSTRAINT "fl_admins_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "flashes" (
    "id" SERIAL NOT NULL,
    "flash_id" TEXT NOT NULL,
    "title" VARCHAR(255),
    "descr" VARCHAR(1024),
    "imgs" TEXT,
    "winmov" TEXT,
    "ticknum" INTEGER,
    "buylimit" INTEGER,
    "estprice" DECIMAL(255,2),
    "type" TEXT,
    "draw_param" INTEGER,
    "flash_color" TEXT,
    "winner_num" INTEGER,
    "winner_prize" TEXT,
    "paymethod" TEXT,
    "startdate" INTEGER,
    "enddate" INTEGER,
    "openstatus" TEXT,
    "username" TEXT,

    CONSTRAINT "flashes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fl_ticket_histories" (
    "id" SERIAL NOT NULL,
    "flash_id" TEXT NOT NULL,
    "ticket_id" TEXT NOT NULL,
    "sold_to" BIGINT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'active',
    "hash" VARCHAR(255),
    "timestamp" BIGINT NOT NULL,

    CONSTRAINT "fl_ticket_histories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "system" (
    "id" SERIAL NOT NULL,
    "totalClicks" BIGINT NOT NULL DEFAULT 0,
    "admins" TEXT NOT NULL,

    CONSTRAINT "system_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tasks" (
    "id" SERIAL NOT NULL,
    "channelAddress" TEXT,
    "title" TEXT,
    "link" TEXT,
    "award" REAL NOT NULL,

    CONSTRAINT "tasks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "transactions" (
    "id" SERIAL NOT NULL,
    "transaction_hash" VARCHAR(255),

    CONSTRAINT "transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "tgId" BIGINT NOT NULL,
    "level" INTEGER NOT NULL DEFAULT 1,
    "discount" INTEGER NOT NULL DEFAULT 5,
    "freeticket" INTEGER NOT NULL DEFAULT 0,
    "gold" INTEGER NOT NULL DEFAULT 0,
    "wpts" INTEGER NOT NULL DEFAULT 0,
    "usdt" REAL NOT NULL DEFAULT 0,
    "energyLeft" INTEGER NOT NULL,
    "dailyEnergy" INTEGER NOT NULL,
    "rechargingEnergyPerSecond" INTEGER NOT NULL DEFAULT 1,
    "lastRestoreEnergyTime" BIGINT NOT NULL,
    "invitedTgId" BIGINT,
    "completedTasks" TEXT NOT NULL,
    "boosts" TEXT NOT NULL,
    "registerTime" BIGINT NOT NULL,
    "lastActivityTime" BIGINT NOT NULL,
    "language" TEXT NOT NULL,
    "goldPerClick" INTEGER NOT NULL DEFAULT 1,
    "autoclickEndTime" BIGINT,
    "username" VARCHAR(128),
    "lastAutoclickTimeSec" BIGINT,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_tgid_key" ON "users"("tgId");

-- CreateIndex
CREATE INDEX "users_invitedtgid_idx" ON "users"("invitedTgId");
