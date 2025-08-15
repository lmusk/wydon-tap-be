import { user_gameinfos, users } from '@prisma/client'

import DatabaseHelper from '../helpers/DatabaseHelper'
import { getUnixTime } from '../utils/utils'

const USER_PER_BATCH = 100
const MS_SLEEPING_BETWEEN_BATCHES = 10000

let dumpedUsers = 0
let fetchedUsers = 0
let corruptedUsers = 0
let ignoredUsers = 0
let batchNumber = 0

let dumpedGameUsers = 0
let fetchedGameUsers = 0
let corruptedGameUsers = 0
let ignoredGameUsers = 0
let GameBatchNumber = 0

const userDumber = async () => {
    async function* fetchUsersKey(db: DatabaseHelper): AsyncGenerator<string, void, unknown> {
        let cursor = '0'
        do {
            try {
                const [nextCursor, scanKeys] = await db.redisClient.scan(cursor, 'MATCH', `user:*`, 'COUNT', 100)
                for (const key of scanKeys) yield key
                cursor = nextCursor
            } catch (error) {
                console.error('Error during SCAN:', error)
                break
            }
        } while (cursor !== '0')
    }

    const fetchUser = async (key: any, db: DatabaseHelper) => {
        try {
            const data = await db.redisClient.get(key)
            if (data) {
                const user = JSON.parse(data)
                // const isUserValid = (user.gold >= 0 || user.gold === null) && user.goldPerClick > 0;
                if (user.updated || !user.level) {
                    await dumpUser(user, db)
                    dumpedUsers++
                    // } else if (!isUserValid) {
                    //   corruptedUsers++;
                    //   await db.redisClient.del(key);
                } else {
                    ignoredUsers++
                }
            }
        } catch (error) {
            console.error(`Error processing key ${key}:`, error)
        }
    }

    const dumpUser = async (user: users, db: DatabaseHelper): Promise<void> => {
        const copyUser = {
            tgId: user.tgId,
            level: user.level ? user.level : 1,
            discount: user.discount ? user.discount : 0,
            freeticket: user.freeticket ? user.freeticket : 0,
            ticketcount: user.ticketcount ? Number(user.ticketcount) : 0,
            wallet: user.wallet,
            gold: user.gold,
            wpts: user.wpts,
            usdt: user.usdt,
            energyLeft: user.energyLeft,
            dailyEnergy: user.dailyEnergy,
            rechargingEnergyPerSecond: user.rechargingEnergyPerSecond,
            lastRestoreEnergyTime: user.lastRestoreEnergyTime,
            invitedTgId: user.invitedTgId,
            completedTasks: user.completedTasks,
            boosts: user.boosts,
            registerTime: user.registerTime,
            lastActivityTime: getUnixTime(),
            language: user.language,
            goldPerClick: user.goldPerClick,
            autoclickEndTime: user.autoclickEndTime,
            username: user.username,
            type: user.type || "RU",
            lastAutoclickTimeSec: user.lastAutoclickTimeSec
        }

        try {
            await db.prismaClient.users.upsert({
                create: copyUser,
                update: copyUser,
                where: { tgId: BigInt(user.tgId) }
            })

            const userData = JSON.stringify({ ...user, updated: false }, (key, value) =>
                typeof value === 'bigint' ? value.toString() : value
            )
            await db.redisClient.set(`user:${user.tgId}`, userData)
        } catch (e) {
            console.log('Error in userUpdateQueue: ', e)
            console.log(user)
            console.log('------------------------------------')
        }
    }

    const logResult = (startTime: any) => {
        const elapsedTime = (Date.now() - (startTime + (batchNumber - 1) * MS_SLEEPING_BETWEEN_BATCHES)) / 1000
        console.log(
            "User Dumper --"+
            `BATCH ${batchNumber} -`,
            `FETCHED: ${fetchedUsers} -`,
            `DUMPED: ${dumpedUsers} -`,
            `CORRUPTED: ${corruptedUsers} -`,
            `IGNORED: ${ignoredUsers} -`,
            `ELAPSED: ${elapsedTime}s`
        )

        dumpedUsers = 0
        fetchedUsers = 0
        corruptedUsers = 0
        ignoredUsers = 0
    }

    while (true) {
        batchNumber = 0

        const startTime = Date.now()
        const db = new DatabaseHelper()

        for await (const key of fetchUsersKey(db)) {
            fetchedUsers++
            await fetchUser(key, db)

            if (fetchedUsers % USER_PER_BATCH === 0) {
                await new Promise((resolve) => setTimeout(resolve, MS_SLEEPING_BETWEEN_BATCHES))
                batchNumber++
                logResult(startTime)
            }
        }

        // await db.closeConnections()

        batchNumber++
        logResult(startTime)
        await new Promise((resolve) => setTimeout(resolve, MS_SLEEPING_BETWEEN_BATCHES))
    }
}

const gameDumber = async () => {
    async function* fetchUsersKey(db: DatabaseHelper): AsyncGenerator<string, void, unknown> {
        let cursor = '0'
        do {
            try {
                const [nextCursor, scanKeys] = await db.redisClient.scan(cursor, 'MATCH', `game:*`, 'COUNT', 100)
                for (const key of scanKeys) yield key
                cursor = nextCursor
            } catch (error) {
                console.error('Error during SCAN:', error)
                break
            }
        } while (cursor !== '0')
    }

    const fetchUser = async (key: any, db: DatabaseHelper) => {
        try {
            const data = await db.redisClient.get(key)
            if (data) {
                const user = JSON.parse(data)
                // const isUserValid = (user.gold >= 0 || user.gold === null) && user.goldPerClick > 0;
                if (user.updated) {
                    await dumpUser(user, db)
                    dumpedGameUsers++
                    // } else if (!isUserValid) {
                    //   corruptedUsers++;
                    //   await db.redisClient.del(key);
                } else {
                    ignoredGameUsers++
                }
            }
        } catch (error) {
            console.error(`Error processing key ${key}:`, error)
        }
    }

    const dumpUser = async (user: user_gameinfos, db: DatabaseHelper): Promise<void> => {
        const copyUser = {
            tgId: user.tgId,
            dash_level: user.dash_level ? user.dash_level : 1
        }

        try {
            await db.prismaClient.user_gameinfos.upsert({
                create: copyUser,
                update: copyUser,
                where: { tgId: BigInt(user.tgId) }
            })

            const userData = JSON.stringify({ ...user, updated: false }, (key, value) =>
                typeof value === 'bigint' ? value.toString() : value
            )
            await db.redisClient.set(`game:${user.tgId}`, userData)
        } catch (e) {
            console.log('Error in userUpdateQueue: ', e)
            console.log(user)
            console.log('------------------------------------')
        }
    }

    const logResult = (startTime: any) => {
        const elapsedTime = (Date.now() - (startTime + (GameBatchNumber - 1) * MS_SLEEPING_BETWEEN_BATCHES)) / 1000
        console.log(
            "Game Dumper --"+
            `BATCH ${GameBatchNumber} -`,
            `FETCHED: ${fetchedGameUsers} -`,
            `DUMPED: ${dumpedGameUsers} -`,
            `CORRUPTED: ${corruptedGameUsers} -`,
            `IGNORED: ${ignoredGameUsers} -`,
            `ELAPSED: ${elapsedTime}s`
        )

        dumpedGameUsers = 0
        fetchedGameUsers = 0
        corruptedGameUsers = 0
        ignoredGameUsers = 0
    }

    while (true) {
        GameBatchNumber = 0

        const startTime = Date.now()
        const db = new DatabaseHelper()

        for await (const key of fetchUsersKey(db)) {
            fetchedGameUsers++
            await fetchUser(key, db)

            if (fetchedGameUsers % USER_PER_BATCH === 0) {
                await new Promise((resolve) => setTimeout(resolve, MS_SLEEPING_BETWEEN_BATCHES))
                GameBatchNumber++
                logResult(startTime)
            }
        }

        // await db.closeConnections()

        GameBatchNumber++
        logResult(startTime)
        await new Promise((resolve) => setTimeout(resolve, MS_SLEEPING_BETWEEN_BATCHES))
    }
}

console.log('Starting custom queue.')
    ; (async () => {
        userDumber();
        gameDumber();
    })()