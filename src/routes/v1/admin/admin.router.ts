import { FastifyInstance } from 'fastify'

import { isAdmin } from '../../../utils/authorize'

import * as handlers from './tasks/tasks.handlers'
import * as schemas from './tasks/tasks.schemas'

async function adminRouter(fastify: FastifyInstance) {
    fastify.post(
        '/admin/tasks/get',
        {
            schema: schemas.getTasksRequestSchema,
            preHandler: [isAdmin]
        },
        handlers.getTasksHandler
    )

    fastify.post(
        '/admin/tasks/update',
        {
            schema: schemas.updateTasksRequestSchema,
            preHandler: [isAdmin]
        },
        handlers.updateTasksHandler
    )

    fastify.post(
        '/admin/tasks/delete',
        {
            schema: schemas.deleteTaskRequestSchema,
            preHandler: [isAdmin]
        },
        handlers.deleteTasksHandler
    )
}

export default adminRouter
