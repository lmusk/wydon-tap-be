import { task_histories } from '@prisma/client'

import DatabaseHelper from "./DatabaseHelper";

class TaskHistoryHelper extends DatabaseHelper {
    async getTaskHistories(task_type: string, user_id: number) {
        const result = await this.prismaClient.task_histories.findMany({
            where: {
                tg_id: user_id,
                task_type: task_type
            }
        });
        return result;
    }
}

export default TaskHistoryHelper