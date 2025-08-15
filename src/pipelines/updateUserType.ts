import { users } from '@prisma/client'

import DatabaseHelper from '../helpers/DatabaseHelper'

const USER_PER_BATCH = 100
const MS_SLEEPING_BETWEEN_BATCHES = 10000

let dumpedUsers = 0
let fetchedUsers = 0
let corruptedUsers = 0
let ignoredUsers = 0
let batchNumber = 0

console.log('Starting custom queue.')
;(async () => {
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
                await dumpUser(user, db)
                dumpedUsers++
            }
        } catch (error) {
            console.error(`Error processing key ${key}:`, error)
        }
    }

    const dumpUser = async (user: users, db: DatabaseHelper): Promise<void> => {
        const copyUser = {
            tgId: user.tgId,
            level: user.level ? user.level : 1,
            discount: 50,
            freeticket: user.freeticket,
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
            lastActivityTime: user.lastActivityTime,
            language: user.language,
            goldPerClick: user.goldPerClick,
            autoclickEndTime: user.autoclickEndTime,
            username: user.username,
            type: "RU",
            lastAutoclickTimeSec: user.lastAutoclickTimeSec
        }

        try {
            await db.prismaClient.users.upsert({
                create: copyUser,
                update: copyUser,
                where: { tgId: BigInt(user.tgId) }
            })

            const userData = JSON.stringify({ ...copyUser, updated: false }, (key, value) =>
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
})()
