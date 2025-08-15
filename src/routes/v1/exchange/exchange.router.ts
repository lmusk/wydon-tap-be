import { FastifyInstance } from 'fastify'

import * as handlers from './exchange.handlers'
import * as schemas from './exchange.schemas'

async function exchangeRouter(fastify: FastifyInstance) {
    fastify.post(
        '/exchange/rates/get',
        {
            schema: schemas.exchangeGetRateRequestSchema
        },
        handlers.getRateHandler
    )

    fastify.post(
        '/exchange/swap',
        {
            schema: schemas.exchangeSwapRequestSchema
        },
        handlers.exchangeSwapHandler
    )
}

export default exchangeRouter
