import { FastifyReply } from 'fastify'
import moment from 'moment-timezone'

import TasksHelper from '../../../../helpers/TasksHelper.js'
import { getLaunchParams } from '../../../../utils/authorize.js'
import { responseObject } from '../../../../utils/responseUtils.js'
import { WydonRequest } from '../../headers.schema.js'

import { TasksGetBodyType } from './tasks.get.schema.js'

const userLocks = new Map();

export async function tasksGetHandler(request: WydonRequest<TasksGetBodyType>, reply: FastifyReply) {
    const { taskType } = request.body;
    const user = getLaunchParams(request.headers['launch-params'])

    if (userLocks.has(user.id)) {
        reply.code(429).send(responseObject('Too many requests, please try again later.', false));
        return;
    }

    userLocks.set(user.id, true);

    try {
        const tasksHelper = new TasksHelper()
        const tasks = await tasksHelper.getTasks(taskType, user.id);

        const serverTimezone = moment.tz.guess();

        reply.send(
            responseObject({
                channels: tasks,
                timezone: serverTimezone
            })
        )
    } catch (error) {
        console.error('Error processing task completion:', error);
        reply.code(500).send(responseObject('internal server error', false));
    } finally {
        userLocks.delete(user.id);
    }
}
