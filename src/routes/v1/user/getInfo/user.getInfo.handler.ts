import { FastifyReply } from 'fastify'

import UserHelper from '../../../../helpers/UserHelper.js'
import { getLaunchParams } from '../../../../utils/authorize.js'
import { responseObject } from '../../../../utils/responseUtils.js'
import { WydonRequest } from '../../headers.schema.js'

import { UserGetInfoBodyType } from './user.getInfo.schema.js'

export async function userGetInfo(request: WydonRequest<UserGetInfoBodyType>, reply: FastifyReply) {
    try {
        const launchParam = getLaunchParams(request.headers['launch-params'])
        const userTgid = launchParam.id

        const userHelper = new UserHelper(userTgid)

        const user = await userHelper.get()
        const energyLeft = await userHelper.getAndUpdateEnergyLeft()

        const scoreData = {
            gold: user.gold,
            goldPerClick: user.goldPerClick,
            dailyEnergy: user.dailyEnergy,
            energyLeft: energyLeft,
            level: user.level,
            discount: user.discount,
            wpts: user.wpts,
            freeticket: user.freeticket,
            wallet: user.wallet
        }

        reply.send(responseObject(scoreData))
    } catch (error) {
        request.server.log.error(error)
        reply.send(error)
    }
}
