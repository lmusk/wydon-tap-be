import DatabaseHelper from '../helpers/DatabaseHelper'
import { getAwardOnUpLevel } from '../utils/levelUtils'

export async function recomputeWpts() {
    const db = new DatabaseHelper()

    const users = await db.prismaClient.users.findMany()

    if (!users) {
        console.log('no users')
        return
    }

    let counter = 0
    let i = 0
    for (const user of users) {
        if (i % 250 === 0) {
            console.log(i, '/', users.length)
        }
        // finds total referrals
        const invitedUsers = await db.prismaClient.users.count({
            where: {
                invitedTgId: user.tgId
            }
        })

        if (invitedUsers === 0) {
            console.log('no invited users')
            continue
        }

        const wptsFromInvites = invitedUsers * 2000
        const wptsFromLevels = getAwardOnUpLevel(user.level, 1)

        const newWpts = wptsFromInvites + wptsFromLevels

        if (newWpts !== user.wpts) {
            console.log(user.username, newWpts, user.wpts)
            counter++

            await db.prismaClient.users.update({
                where: {
                    tgId: user.tgId
                },
                data: {
                    wpts: newWpts
                }
            })
        }
        i++
    }

    console.log(counter)
}
