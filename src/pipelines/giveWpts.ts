import SystemHelper from '../helpers/SystemHelper.js'
import UserHelper from '../helpers/UserHelper.js'

export async function giveWpts() {
    const systemHelper = new SystemHelper()
    const wpts = 60000

    const tgUsers = await systemHelper.getTotalTgIds()

    tgUsers.map(async (tgId) => {
        try {
            const userHelper = new UserHelper(Number(tgId))
            const user = await userHelper.get()
            // await user.addWPTS(wpts)
            if (user.username === 'Bolsta45' || user.username === 'Ladykeni') {
                await userHelper.setFreeticket(user.freeticket + 2)
            } else {
                await userHelper.setFreeticket(user.freeticket + 1)
            }
        } catch (error) {
            console.log(error)
        }
    })
}

giveWpts()
