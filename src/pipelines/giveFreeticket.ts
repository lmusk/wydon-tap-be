import DatabaseHelper from '../helpers/DatabaseHelper'
import SystemHelper from '../helpers/SystemHelper.js'
import UserHelper from '../helpers/UserHelper.js'

export async function giveWpts() {
    const db = new DatabaseHelper()

    const BulkUpdate = await db.prismaClient.users.updateMany({
        data: {
            freeticket: { increment: 1 }
        },
        where: {}
    })
    console.log(BulkUpdate, 'BulkUpdate Result')

    const systemHelper = new SystemHelper()
    const tgUsers = await systemHelper.getTotalTgIds()

    console.log(tgUsers, 'tgUsers')

    tgUsers.map(async (tgId) => {
        try {
            const userHelper = new UserHelper(Number(tgId))
            const user = await userHelper.get()
            await userHelper.setFreeticket(user.freeticket + 1)
        } catch (error) {
            console.log(error)
        }
    })
    console.log('all done')
}

giveWpts()
