import { FastifyInstance } from 'fastify'
import { FastifyReply } from 'fastify'

import { responseObject } from '../../../utils/responseUtils.js'
import { WydonRequest } from '../headers.schema.js'

import { HealthBodyType } from './user.getInfo.schema.js'

async function healthRouter(fastify: FastifyInstance) {
    fastify.get('/health', (request: WydonRequest<HealthBodyType>, reply: FastifyReply) => {
        // test commit
        reply.send(
            responseObject({
                success: true
            })
        )
    })
}

export default healthRouter
