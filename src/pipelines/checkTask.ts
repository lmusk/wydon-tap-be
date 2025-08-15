import { FastifyInstance } from "fastify";
import cron from 'node-cron';

import TasksHelper from "../helpers/TasksHelper";
import { fastify } from "..";
import { CREATE_TASK } from "../socket/events";

const checkTask = () => {
    const taskHelper = new TasksHelper();
    // const { io } = fastify
    const executeQuery = async () => {
        const currentTime = Math.floor(Date.now() / 1000)
        const pendingTask = await taskHelper.getPendingTasks();

        if (pendingTask) {
            if ((pendingTask.start_date && pendingTask.start_date < currentTime) || !pendingTask.start_date) {
                console.log("Start Task");
                await taskHelper.setPendingTaskToStart(pendingTask.id);
                const { io } = fastify
                io.emit(CREATE_TASK)
            }
        }

        const openedTask = await taskHelper.getOpenTask();

        if (openedTask && openedTask.end_date) {
            if (openedTask.end_date < currentTime) {
                await taskHelper.setOpenedTaskToExpire(openedTask.id);
            }
        }
    }

    cron.schedule('*/20 * * * * *', async () => {
        executeQuery()
    })
}

export default {
    checkTask
}