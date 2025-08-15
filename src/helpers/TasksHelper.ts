import { tasks } from '@prisma/client'

import DatabaseHelper from './DatabaseHelper'

class TasksHelper extends DatabaseHelper {
    async getTasks(task_type: string, user_id: number) {
        const tasks = await this.prismaClient.tasks.findMany({
            where: {
                category: task_type,
                status: 'active',
            },
        });

        const tasksWithStatus = await Promise.all(
            tasks.map(async (task) => {
                const taskHistory = await this.prismaClient.task_histories.findFirst({
                    where: {
                        tg_id: user_id,
                        task_id: task.id,
                        task_type: task_type
                    },
                    orderBy: {
                        created_at: 'desc',
                    },
                });

                const todayStart = Math.floor(new Date(new Date().setHours(0, 0, 0, 0)).getTime() / 1000);

                let completion_status = false;
                if (taskHistory) {
                    const latestCreatedAt = taskHistory.created_at;
                    completion_status = (task_type === 'DAILY')
                        ? (latestCreatedAt >= todayStart)
                        : true;
                }

                return {
                    ...task,
                    completion_status,
                    task_status: taskHistory?.task_status || "pending",
                    taskHistoryId: taskHistory?.id,
                };
            })
        );

        return tasksWithStatus;
    }

    async checkTaskCompletion(taskId: number, userId: number) {
        const task = await this.prismaClient.tasks.findUnique({
            where: {
                id: taskId,
                status: 'active'
            }
        })

        if (!task) {
            return { status: false, msg: 'Task not found' }
        }

        const latestHistory = await this.prismaClient.task_histories.findFirst({
            where: {
                tg_id: userId,
                task_id: taskId,
                task_type: task.category
            },
            orderBy: {
                created_at: 'desc'
            }
        });

        let isCompleted = false;

        if (latestHistory) {
            if (task.category === 'DAILY') {
                const todayStart = Math.floor(new Date(new Date().setHours(0, 0, 0, 0)).getTime() / 1000);
                isCompleted = latestHistory.created_at >= todayStart;
            } else {
                isCompleted = true;
            }
        }
        if (!isCompleted) {
            await this.prismaClient.task_histories.create({
                data: {
                    tg_id: userId,
                    task_type: task.category,
                    task_id: taskId,
                    task_status: 'pending',
                    created_at: Math.floor(Date.now() / 1000),
                }
            })

            return { status: true, isCompleted, msg: 'Task was completed', task }
        }

        return { status: false, isCompleted, msg: 'Task has already been completed', task };
    }

    async checkAlreadyClaimed(id: number) {
        const history = await this.prismaClient.task_histories.findFirst({
            where: {
                id
            },
            orderBy: {
                created_at: 'desc'
            }
        });
        if (!history) return { status: true, msg: 'Invalid task history!' };
        if (history?.task_status === 'claim') return { status: true, msg: 'Already claimed!' };
        return { status: false, msg: '' };
    }

    async claimTaskStatus(id: number, tg_id: number) {
        await this.prismaClient.task_histories.update({
            data: {
                task_status: 'claim'
            },
            where: {
                id,
                tg_id
            }
        })

        return true;
    }

    async getPendingTasks() {
        const result = await this.prismaClient.tasks.findFirst({
            where: {
                status: 'scheduled'
            },
            orderBy: {
                end_date: 'asc'
            }
        })

        return result
    }

    async getOpenTask() {
        const result = await this.prismaClient.tasks.findFirst({
            where: {
                status: 'active'
            },
            orderBy: {
                end_date: 'asc'
            }
        })

        return result
    }

    async getTaskById(id: number) {
        const result = await this.prismaClient.tasks.findUnique({
            where: {
                id
            }
        })
        return result
    }

    async getNotCompletedTask(tg_id: number) {
        try {
            type TaskCategory = 'DAILY' | 'FLASHES' | 'ACHIEVEMENTS';
            const tasks = await this.prismaClient.tasks.findMany({
                where: {
                    status: 'active'
                }
            });

            const taskHistories = await this.prismaClient.task_histories.findMany({
                where: {
                    tg_id
                }
            });

            const latestTaskHistoryMap = new Map<number, number>();

            for (const history of taskHistories) {
                const currentLatest = latestTaskHistoryMap.get(history.task_id);
                if (!currentLatest || history.created_at > currentLatest) {
                    latestTaskHistoryMap.set(history.task_id, history.created_at);
                }
            }

            const todayStart = Math.floor(new Date(new Date().setHours(0, 0, 0, 0)).getTime() / 1000);

            const notCompletedCountByType: Record<TaskCategory, number> = {
                DAILY: 0,
                FLASHES: 0,
                ACHIEVEMENTS: 0,
            };

            tasks.forEach(task => {
                const latestCreatedAt = latestTaskHistoryMap.get(task.id);

                let isNotCompleted;
                if (task.category === 'DAILY') {
                    isNotCompleted = latestCreatedAt === undefined || latestCreatedAt < todayStart;
                } else {
                    isNotCompleted = latestCreatedAt === undefined;
                }

                if (isNotCompleted) {
                    notCompletedCountByType[task.category as TaskCategory] += 1;
                }
            });

            return notCompletedCountByType;
        } catch (error) {
            console.log("error:", error);
        }
    }

    async setPendingTaskToStart(id: number) {
        return this.prismaClient.tasks.update({
            data: {
                status: 'active'
            },
            where: {
                id
            }
        })
    }

    async setOpenedTaskToExpire(id: number) {
        return this.prismaClient.tasks.update({
            data: {
                status: 'expired'
            },
            where: {
                id
            }
        })
    }

    async updateTask(id: number, updates: Partial<Omit<tasks, 'id'>>) {
        return this.prismaClient.tasks.update({
            where: {
                id
            },
            data: updates
        })
    }

    async deleteTask(id: number) {
        return this.prismaClient.tasks.delete({
            where: {
                id
            }
        })
    }

    async createTask(task: Omit<tasks, 'id'>) {
        return this.prismaClient.tasks.create({
            data: task
        })
    }
}

export default TasksHelper
