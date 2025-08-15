import { FastifyInstance } from 'fastify'

import * as handlers from './tasks.handlers'
import * as schemas from './tasks.schemas'

async function tasksRouter(fastify: FastifyInstance) {
    fastify.post(
        '/tasks/get',
        {
            schema: schemas.tasksGetRequestSchema
        },
        handlers.tasksGetHandler
    )
    fastify.post(
        '/tasks/check',
        {
            schema: schemas.tasksCheckRequestSchema
        },
        handlers.tasksCheckHandler
    )
    fastify.post(
        '/tasks/get-not-completed-tasks-count',
        {
            schema: schemas.tasksGetNotCompletedRequestSchema
        },
        handlers.tasksGetCounts
    )

    fastify.post(
        '/tasks/claim',
        {
            schema: schemas.tasksClaimRewardRequestSchema
        },
        handlers.tasksClaimReward
    )
}

export default tasksRouter
