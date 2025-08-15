import { FastifyReply } from 'fastify'

import TasksHelper from '../../../../../helpers/TasksHelper'
import { responseObject } from '../../../../../utils/responseUtils'
import { WydonRequest } from '../../../headers.schema'

import { DeleteTaskRequestBody } from './tasks.delete.schema'

export async function deleteTasksHandler(request: WydonRequest<DeleteTaskRequestBody>, reply: FastifyReply) {
    const { id } = request.body

    const tasksHelper = new TasksHelper()
    await tasksHelper.deleteTask(id)

    reply.send(responseObject('ok'))
}
