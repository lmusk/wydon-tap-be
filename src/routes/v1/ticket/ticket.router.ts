import { FastifyInstance } from 'fastify'

import * as handlers from './ticket.handlers'
import * as schemas from './ticket.schemas'

async function flashRouter(fastify: FastifyInstance) {
    fastify.post(
        '/ticket/myticket',
        {
            schema: schemas.ticketGetListBodySchema
        },
        handlers.getList
    )
}

export default flashRouter
