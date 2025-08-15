import { FastifyReply } from 'fastify'

import { responseObject } from '../../../../utils/responseUtils.js'
import { WydonRequest } from '../../headers.schema'
import { EXCHANGE_RATE_GOLD_PER_USDT } from '../config'

import { ExchangeGetRateRequestBody } from './exchange.getrate.schema'

export async function getRateHandler(_request: WydonRequest<ExchangeGetRateRequestBody>, reply: FastifyReply) {
    reply.send(
        responseObject({
            //goldPerROCKET: EXCHANGE_RATE_GOLD_PER_ROCKET,
            goldPerUSDT: EXCHANGE_RATE_GOLD_PER_USDT
        })
    )
}
