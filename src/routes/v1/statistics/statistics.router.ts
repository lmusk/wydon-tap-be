import { FastifyInstance } from 'fastify'

import { handlerWithContext } from '../../../fastify'

import * as handlers from './statistics.handlers'
import * as schemas from './statistics.schemas'

async function statisticsRouter(fastify: FastifyInstance) {
    fastify.post(
        '/statistics/get',
        {
            schema: schemas.statisticsGetRequestSchema
        },
        handlerWithContext(handlers.statisticsGetHandler, { fastify })
    )
}

export default statisticsRouter
