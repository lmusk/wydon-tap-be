import { FastifyReply } from 'fastify'

import UserHelper from '../../../../helpers/UserHelper.js'
import { getLaunchParams } from '../../../../utils/authorize.js'
import { responseObject } from '../../../../utils/responseUtils.js'
import { WydonRequest } from '../../headers.schema.js'

import { UserWithdrawalBodyType } from './user.withdrawal.schema.js'

export async function userWithdrawal(request: WydonRequest<UserWithdrawalBodyType>, reply: FastifyReply) {
    const { token, amount, cryptoNetwork, cryptoAddress } = request.body

    const user = getLaunchParams(request.headers['launch-params'])

    if (!['usdt'].includes(token)) {
        return reply.send(responseObject('invalid token', false))
    }

    if (amount < 1 || amount > 1e6) {
        return reply.send(responseObject('invalid amount', false))
    }

    if (!['trc20', 'bep20'].includes(cryptoNetwork)) {
        return reply.send(responseObject('invalid network', false))
    }

    const regExp = /^[0-9a-fA-FTx]+$/
    if (!regExp.test(cryptoAddress)) {
        return reply.send(responseObject('invalid address', false))
    }

    if (cryptoAddress.length > 100) {
        return reply.send(responseObject('invalid address', false))
    }

    const userHelper = new UserHelper(user.id)

    switch (token) {
        case 'usdt': {
            await userHelper.reduceUSDT(amount)

            break
        }
    }

    reply.send(responseObject('ok'))
}
