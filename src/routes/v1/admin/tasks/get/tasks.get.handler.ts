import { FastifyReply } from 'fastify'

import TasksHelper from '../../../../../helpers/TasksHelper'
import { responseObject } from '../../../../../utils/responseUtils'
import { WydonRequest } from '../../../headers.schema'

import { GetTasksRequestBody } from './tasks.get.schema'

export async function getTasksHandler(_request: WydonRequest<GetTasksRequestBody>, reply: FastifyReply) {
    const tasksHelper = new TasksHelper()
    const tasks = await tasksHelper.getTasks()
    reply.send(responseObject({ tasks }))
}
