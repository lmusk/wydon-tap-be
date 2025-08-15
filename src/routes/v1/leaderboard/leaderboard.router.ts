import { FastifyInstance } from 'fastify'

import * as handlers from './leaderboard.handlers'
import * as schemas from './leaderboard.schemas'

async function leaderboardRouter(fastify: FastifyInstance) {
    fastify.post(
        '/leaderboard/get',
        {
            schema: schemas.leaderboardGetRequestSchema
        },
        handlers.leaderboardGetHandler
    )
}

export default leaderboardRouter
