import DatabaseHelper from '../../helpers/DatabaseHelper'

console.log('Generating fake users.')

// Generate new records based on the last user
const generateMoreUsers = async () => {
    try {
        const db = new DatabaseHelper()

        // Fetch all user keys
        const lastUser = await db.prismaClient.users.findFirst({
            select: { id: true, tgId: true },
            orderBy: { id: 'desc' }
        })

        const lastId = lastUser?.id ?? 1
        const lastTgId = BigInt(lastUser?.tgId ?? 1)

        // Generate 100 new users
        for (let i = 1; i <= 10000; i++) {
            const newId = lastId + i
            const newTgId = (lastTgId + BigInt(i)).toString()

            const newUser = {
                id: newId,
                tgId: newTgId,
                level: 1,
                gold: 0,
                wpts: 0,
                usdt: 0,
                energyLeft: 10000,
                dailyEnergy: 10000,
                rechargingEnergyPerSecond: 1,
                lastRestoreEnergyTime: '1732714794',
                invitedTgId: null,
                completedTasks: '{}',
                boosts: '{}',
                registerTime: '1732714794',
                lastActivityTime: '1732714794',
                language: 'en',
                goldPerClick: 1,
                autoclickEndTime: null,
                username: `FakeUser-${newId}`,
                lastAutoclickTimeSec: null,
                updated: Math.random() < 0.5
            }

            await db.redisClient.set(`user:${newTgId}`, JSON.stringify(newUser)) // Insert into Redis
        }

        // db.closeConnections() // Close Redis connection

        console.log(`Generated and inserted 500 new users starting from ID ${lastId + 1}.`)
    } catch (err) {
        console.error('Error generating new users:', err)
    }
}

generateMoreUsers()
