import { FastifyReply } from 'fastify'

import UserHelper from '../../../../helpers/UserHelper'
import { getLaunchParams } from '../../../../utils/authorize'
import { responseObject } from '../../../../utils/responseUtils'
import { getUnixTime } from '../../../../utils/utils'
import { WydonRequest } from '../../headers.schema'

import { AutoclickActivateRequestBody } from './autoclick.activate.schema'

const costPerHour = 25e3

export async function activateAutoclickHandler(
    request: WydonRequest<AutoclickActivateRequestBody>,
    reply: FastifyReply
) {
    const { duration } = request.body
    const user = getLaunchParams(request.headers['launch-params'])

    if (duration < 1 || duration > 48) {
        return reply.send(responseObject('invalid duration', false))
    }

    const userHelper = new UserHelper(user.id)
    const { gold, autoclickEndTime } = await userHelper.getScore()

    const cost = costPerHour * duration

    if (gold < cost) {
        return reply.send(responseObject('not enough gold', false))
    }

    if (autoclickEndTime !== null) {
        return reply.send(responseObject('you have this boost', false))
    }

    const newAutoclickEndTime = getUnixTime() + duration * 3600

    await userHelper.set({
        autoclickEndTime: BigInt(newAutoclickEndTime),
        lastAutoclickTimeSec: BigInt(getUnixTime())
    })

    await userHelper.reduceGold(cost)

    reply.send(responseObject({ autoclickEndTime: newAutoclickEndTime }))
}
