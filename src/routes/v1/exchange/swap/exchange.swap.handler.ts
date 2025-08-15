import { FastifyReply } from 'fastify'

import UserHelper from '../../../../helpers/UserHelper.js'
import { getLaunchParams } from '../../../../utils/authorize.js'
import { responseObject } from '../../../../utils/responseUtils.js'
import { WydonRequest } from '../../headers.schema'
import { EXCHANGE_RATE_GOLD_PER_USDT } from '../config'

import { ExchangeSwapBodyType } from './exchange.swap.schema'

export async function exchangeSwapHandler(request: WydonRequest<ExchangeSwapBodyType>, reply: FastifyReply) {
    const usdtCount = Math.floor(request.body['usdtCount'])

    if (usdtCount < 1 || usdtCount > 99999) {
        return reply.code(400).send(responseObject('invalid usdt count', false))
    }

    const user = getLaunchParams(request.headers['launch-params'])

    const userHelper = new UserHelper(user.id)
    const { wpts } = await user.getScore()

    const needGold = EXCHANGE_RATE_GOLD_PER_USDT * usdtCount
    if (needGold > wpts) {
        return reply.code(400).send(responseObject('not enough gold', false))
    }

    // TODO - make this into 1 single call
    await userHelper.reduceWPTS(needGold)
    await userHelper.addUSDT(usdtCount)

    reply.send(responseObject('ok'))
}
