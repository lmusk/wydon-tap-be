import { FastifyReply } from "fastify";
import { TasksGetNotCompletedBodyType } from "./task.getNotCompletedTask.schema";
import { WydonRequest } from "../../headers.schema";
import { getLaunchParams } from "../../../../utils/authorize";
import TasksHelper from "../../../../helpers/TasksHelper";
import { responseObject } from "../../../../utils/responseUtils";

export async function tasksGetCounts(request: WydonRequest<TasksGetNotCompletedBodyType>, reply: FastifyReply) {
    try {
        const user = getLaunchParams(request.headers['launch-params'])
        const tasksHelper = new TasksHelper()

        const counts = await tasksHelper.getNotCompletedTask(user.id);

        reply.send(
            responseObject({
                counts
            })
        )
    } catch (error) {
        reply.send(
            responseObject({
                status: false,
                err: 'Network Error'
            })
        )
    }
}
