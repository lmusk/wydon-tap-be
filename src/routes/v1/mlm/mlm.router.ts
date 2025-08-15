import { FastifyInstance } from 'fastify'

import * as schema from './mlm.schema'
import * as handler from './mlm.handler';

async function mlmRouter(fastify: FastifyInstance) {
    fastify.post(
        '/mlm/getFlashes',
        {
            schema: schema.getFlashesBodySchema
        },
        handler.getFlashes
    )
    fastify.post(
        '/mlm/getTicketHistoryByFlash',
        {
            schema: schema.getTicketHistoryByFlashBodySchema
        },
        handler.getTicketHistoryByFlashId
    ),
        fastify.post(
            '/mlm/checkAndRegister',
            {
                schema: schema.checkUserBodySchema
            },
            handler.checkUser
        )
}

export default mlmRouter;