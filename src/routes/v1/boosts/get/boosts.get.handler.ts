import { FastifyReply } from 'fastify'

import UserHelper from '../../../../helpers/UserHelper.js'
import { getLaunchParams } from '../../../../utils/authorize.js'
import { responseObject } from '../../../../utils/responseUtils.js'
import { isKeyOf } from '../../../../utils/utils.js'
import { WydonRequest } from '../../headers.schema.js'
import { BOOSTS } from '../config.js'

import { BoostsGetRequestBody } from './boosts.get.schema.js'

export async function getBoostsHandler(request: WydonRequest<BoostsGetRequestBody>, reply: FastifyReply) {
    const user = getLaunchParams(request.headers['launch-params'])

    const boosts = Object.keys(BOOSTS)

    const userHelper = new UserHelper(Number(user.id))
    const boostsLevels = await userHelper.getBoosts()

    const result = boosts.map((boostName) => {
        if (!isKeyOf(BOOSTS, boostName)) {
            return null
        }

        const boost = BOOSTS[boostName]
        const level = boostsLevels[boostName] ?? 0

        const newLevel = level + 1
        let updateCost = -1

        if (boost.levels?.[newLevel]) {
            updateCost = boost.levels[newLevel].cost
        }

        return {
            level,
            id: boost.id,
            name: boost.name,
            emoji: boost.emoji,
            updateCost: updateCost,
            updateCostCurrency: boost.currency
        }
    })

    reply.send(responseObject(result))
}
