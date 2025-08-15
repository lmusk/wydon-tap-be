import { Socket } from 'socket.io'

import UserHelper from '../../helpers/UserHelper'
import { AUTOCLICK } from '../events'

const autoclickEvent = async (
    socket: Socket,
    { userId }: { launchParams: string; userId: number; version: string }
) => {
    socket.on(AUTOCLICK, async () => {
        const user = new UserHelper(userId)
        const score = await user.getScore()

        if (score['autoclickEndTime'] === null) {
            return
        }

        if (score['energyLeft'] < 1) {
            return
        }

        await Promise.all([user.reduceEnergy(score.energyLeft), user.addGold(score.energyLeft)])
    })
}

export default autoclickEvent
