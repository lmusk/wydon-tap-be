import { FastifyInstance } from 'fastify'

import * as handlers from './boosts.handlers'
import * as schemas from './boosts.schemas'

async function boostsRouter(fastify: FastifyInstance) {
    fastify.post(
        '/boosts/buy',
        {
            schema: schemas.boostsBuyRequestSchema
        },
        handlers.buyBoostHandler
    )

    fastify.post(
        '/boosts/get',
        {
            schema: schemas.boostsGetRequestSchema
        },
        handlers.getBoostsHandler
    )

    fastify.post(
        '/boosts/autoclick',
        {
            schema: schemas.autoclickActivateRequestSchema
        },
        handlers.activateAutoclickHandler
    )
}

export default boostsRouter
