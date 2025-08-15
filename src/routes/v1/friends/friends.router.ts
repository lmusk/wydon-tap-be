import { FastifyInstance } from 'fastify'

import * as handlers from './friends.handlers'
import * as schemas from './friends.schemas'

async function friendsRouter(fastify: FastifyInstance) {
    fastify.post(
        '/friends/get',
        {
            schema: schemas.friendsGetRequestSchema
        },
        handlers.friendsGetHandler
    )
    fastify.post(
        '/friends/get-referral',
        {
            schema: schemas.friendsGetRequestSchema
        },
        handlers.friendsGetReferralHandler
    )
}

export default friendsRouter
