import { Socket } from 'socket.io'

import UserHelper from '../../helpers/UserHelper'
import { getUnixTime } from '../../utils/utils'
import { CLICKS, UPDATE_SCORE } from '../events.js'

const clicksEvent = async (socket: Socket, { userId }: { launchParams: string; userId: number; version: string }) => {
    socket.on(CLICKS, async ({ count, autoclick }) => {
        count = Number(count).toFixed(0)

        if (count < 1) {
            return
        }

        if (count > 100) {
            console.log('invalid count for (id count): ', userId, count)
            return
        }

        const user = new UserHelper(userId, /* saveOnSet */ false)

        const { goldPerClick, energyLeft } = await user.getScore()

        const goldCount = count * goldPerClick
        const needEnergy = goldCount

        if (energyLeft < needEnergy) {
            return
        }

        await user.reduceEnergy(needEnergy)
        await user.addGold(goldCount)
        await user.maybeUpLevel()

        if (autoclick) {
            await user.set({ lastAutoclickTimeSec: BigInt(getUnixTime()) })
        }

        const newScore = await user.getScore()
        await socket.emit(UPDATE_SCORE, newScore)
    })
}

export default clicksEvent
