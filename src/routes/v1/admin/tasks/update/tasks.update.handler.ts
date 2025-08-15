import { FastifyReply } from 'fastify'

import TasksHelper from '../../../../../helpers/TasksHelper'
import { responseObject } from '../../../../../utils/responseUtils'
import { WydonRequest } from '../../../headers.schema'

import { UpdateTasksRequestBody } from './tasks.update.schema'

export async function updateTasksHandler(request: WydonRequest<UpdateTasksRequestBody>, reply: FastifyReply) {
    const { award, channelAddress, link, id, title } = request.body

    if (award < 1) {
        return reply.send(responseObject('invalid award', false))
    }

    if (title.length < 1) {
        return reply.send(responseObject('invalid title', false))
    }

    if (!channelAddress && !link) {
        return reply.send(responseObject('invalid params', false))
    }

    if (channelAddress) {
        if (channelAddress.length < 2 || channelAddress.length > 150) {
            return reply.send(responseObject('invalid channelAddress', false))
        }
    }

    const tasksHelper = new TasksHelper()

    const updates = {
        channelAddress: channelAddress ?? null,
        link: link ?? null,
        award,
        title
    }

    if (id) {
        await tasksHelper.updateTask(id, updates)
        reply.send(responseObject('ok'))

        return
    }

    // create
    await tasksHelper.createTask(updates)

    reply.send(responseObject('ok'))
}
