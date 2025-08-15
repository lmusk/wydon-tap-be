import { FastifyReply } from 'fastify'

import TasksHelper from '../../../../helpers/TasksHelper.js'
import UserHelper from '../../../../helpers/UserHelper.js'
import { getLaunchParams } from '../../../../utils/authorize.js'
import { responseObject } from '../../../../utils/responseUtils.js'
import { checkChannelSubscribe } from '../../../../utils/telegram.js'
import { WydonRequest } from '../../headers.schema.js'

import { TasksCheckBodyType } from './tasks.check.schema.js'
import { verifySignature } from '../../../../utils/utils.js'

const userLocks = new Map();

export async function tasksCheckHandler(request: WydonRequest<TasksCheckBodyType>, reply: FastifyReply) {
    const { id, signatureBase64, pubKey } = request.body
    const user = getLaunchParams(request.headers['launch-params'])
    const X_Time = request.headers['x-timestamp'];

    const timeValid = Number(X_Time) + 5000 > new Date().valueOf();
    const isValid = verifySignature(signatureBase64, pubKey, JSON.stringify(
        {
            id
        }));
    if (!isValid || !timeValid) {
        return reply.send(
            responseObject({
                status: false,
                err: 'Invalid Signature!'
            })
        )
    }
    if (userLocks.has(user.id)) {
        reply.code(429).send(responseObject('Too many requests, please try again later.', false));
        return;
    }
    userLocks.set(user.id, true);
    try {
        const tasksHelper = new TasksHelper()
        const task = await tasksHelper.getTaskById(id);
        let checkMessage: any;
        if (task) {
            if (task.title === 'Add “Wydonian” to your Telegram Username') {
                const containsWydonian = user.username.includes('Wydonian');
                if (containsWydonian) {
                    checkMessage = await tasksHelper.checkTaskCompletion(id, user.id);
                }
            }
            if (task.title === 'Connect your TON Wallet') {
                reply.send(
                    responseObject({
                        status: 'failed',
                    })
                )
            }
            if (task.category !== 'FLASHES') {
                checkMessage = await tasksHelper.checkTaskCompletion(id, user.id);
            }
            if (checkMessage.status) {

                reply.send(
                    responseObject({
                        status: 'ok',
                        rewardType: checkMessage.task?.reward_type,
                        rewardValue: checkMessage.task?.reward_value
                    })
                )
            } else {
                reply.code(400).send(
                    responseObject(checkMessage.msg, false)
                )
            }
        } else {
            reply.code(400).send(
                responseObject('That task doesn`t exist', false)
            )
        }
    } catch (error) {
        console.error('Error processing task completion:', error);
        reply.code(500).send(responseObject('internal server error', false));
    } finally {
        userLocks.delete(user.id);
    }
}
