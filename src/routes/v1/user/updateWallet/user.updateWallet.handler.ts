import { FastifyReply } from 'fastify'

import UserHelper from '../../../../helpers/UserHelper.js'
import TasksHelper from '../../../../helpers/TasksHelper.js'
import { getLaunchParams } from '../../../../utils/authorize.js'
import { responseObject } from '../../../../utils/responseUtils.js'
import { WydonRequest } from '../../headers.schema.js'

import { UserUpdateWalletBodyType } from './user.updateWallet.schema.js'

const userLocks = new Map();

export async function updateWallet(request: WydonRequest<UserUpdateWalletBodyType>, reply: FastifyReply) {
    const { wallet } = request.body

    const launchParam = getLaunchParams(request.headers['launch-params'])
    const userTgid = launchParam.id
    const user = getLaunchParams(request.headers['launch-params'])

    if (userLocks.has(user.id)) {
        reply.code(429).send(responseObject('Too many requests, please try again later.', false));
        return;
    }

    userLocks.set(user.id, true);
    try {
        const userHelper = new UserHelper(userTgid)
        const taskHelper = new TasksHelper();
        const tasks = await taskHelper.getTasks('ACHIEVEMENTS', userTgid);
        const task = tasks.find(item => item.title === 'Connect your TON Wallet');
        if (task && !task.completion_status) {
            await taskHelper.checkTaskCompletion(task.id, userTgid);
        }

        const userInfo = await userHelper.get();
        if (userInfo.wallet !== wallet)
            await userHelper.set({ wallet })

        reply.send(responseObject({ status: true }))
    } catch (error) {
        request.server.log.error(error)
        reply.send(error)
    } finally {
        userLocks.delete(user.id);
    }
}
