import UserHelper from '../../helpers/UserHelper'
import { getLaunchParams } from '../../utils/authorize.js'
import { getUnixTime } from '../../utils/utils'
import { CREATE_FLASH, UPDATE_SCORE } from '../events.js'

export const sockets: any = {}

const connectSocketEvent = async (
    socket: any,
    fastify: any,
    { launchParams, userId }: { launchParams: string; userId: number; version: string }
) => {
    if (!sockets[userId]) {
        sockets[userId] = socket
    }

    const userHelper = new UserHelper(userId)

    const userFlag = await userHelper.isRegistered()
    if (!userFlag) {
        const user = await getLaunchParams(launchParams)
        console.log(user, 'user there is no user')
        await userHelper.customregister(user.username)
    }

    const {
        energyLeft: energyLeftPreRefresh,
        autoclickEndTime,
        lastAutoclickTimeSec,
        rechargingEnergyPerSecond,
        goldPerClick,
        dailyEnergy
    } = await userHelper.get()

    if (autoclickEndTime !== null) {
        const secsMissing = Math.min(getUnixTime(), Number(autoclickEndTime)) - Number(lastAutoclickTimeSec)

        if (secsMissing <= 0) {
            const score = await userHelper.getScore()
            await socket.emit(UPDATE_SCORE, score)
            return
        }

        if (autoclickEndTime < getUnixTime()) {
            await userHelper.set({ autoclickEndTime: null })
        }

        // If the gold per click is the same or less than the recharged energy per
        // second, they we can just add the gold per sec of the tapbot.
        if (rechargingEnergyPerSecond >= goldPerClick) {
            await userHelper.addGold(goldPerClick * secsMissing)
        } else {
            const availEnergy = rechargingEnergyPerSecond * secsMissing + energyLeftPreRefresh
            const mintedGold = Math.min(availEnergy, goldPerClick * secsMissing)
            await userHelper.addGold(mintedGold)
            await userHelper.set({
                energyLeft: Math.min(availEnergy - mintedGold, dailyEnergy)
            })
        }

        await userHelper.set({ lastAutoclickTimeSec: BigInt(getUnixTime()) })
    }

    const score = await userHelper.getScore()
    await socket.emit(UPDATE_SCORE, score)
}

export default connectSocketEvent
