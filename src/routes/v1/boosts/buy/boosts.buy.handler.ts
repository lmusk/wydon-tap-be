import { FastifyReply } from 'fastify'

import UserHelper from '../../../../helpers/UserHelper.js'
import { getLaunchParams } from '../../../../utils/authorize.js'
import { responseObject } from '../../../../utils/responseUtils.js'
import { isKeyOf } from '../../../../utils/utils.js'
import { WydonRequest } from '../../headers.schema.js'
import { BOOSTS } from '../config.js'

import { BoostsBuyRequestBody } from './boosts.buy.schema.js'

export async function buyBoostHandler(request: WydonRequest<BoostsBuyRequestBody>, reply: FastifyReply) {
    const boostName = request.body.boost
    const user = getLaunchParams(request.headers['launch-params'])

    if (!isKeyOf(BOOSTS, boostName)) {
        return reply.code(400).send(responseObject('invalid boost', false))
    }
    const userHelper = new UserHelper(user.id)

    const boostLevel = await userHelper.getBoostLevel(boostName)

    const boostInfo = BOOSTS[boostName]
    const newLevel = boostLevel + 1

    if (boostInfo.id === 'tapbot') {
        return reply.code(400).send(responseObject('tapbot does not have levels', false))
    }

    if (!boostInfo.levels?.[newLevel]) {
        return reply.code(400).send(responseObject('max level', false))
    }

    const cost = boostInfo.levels[newLevel].cost

    const userData = await userHelper.get()

    if (userData.gold < cost) {
        return reply.code(400).send(responseObject('not enough gold', false))
    }

    await userHelper.reduceGold(cost)
    await userHelper.setBoostLevel(boostName, newLevel)

    const { [boostInfo.effect.field]: currentValue } = await userHelper.get()

    const newValue = currentValue + boostInfo.effect.addCount

    const updateData = { [boostInfo.effect.field]: newValue }
    await userHelper.set(updateData)

    return reply.send(responseObject(updateData))
}
