import { FastifyReply } from "fastify";

import { WydonRequest } from "../../headers.schema";
import { TasksClaimRewardBodyType } from "./tasks.claimReward.schema";
import { getLaunchParams } from "../../../../utils/authorize";
import { responseObject } from "../../../../utils/responseUtils";
import TasksHelper from "../../../../helpers/TasksHelper";
import UserHelper from "../../../../helpers/UserHelper";
import { decryptData, verifySignature } from "../../../../utils/utils";
import { config } from "../../../../config";

const userLocks = new Map();


export async function tasksClaimReward(request: WydonRequest<TasksClaimRewardBodyType>, reply: FastifyReply) {
    const { signatureBase64, pubKey, encryptedData } = request.body;
    const user = getLaunchParams(request.headers['launch-params'])
    const X_Time = request.headers['x-timestamp'];

    const decryptedData = decryptData(encryptedData, config.secretKey);

    const { task_id, task_history_id } = JSON.parse(decryptedData);

    const timeValid = Number(X_Time) + 5000 > new Date().valueOf();
    const isValid = verifySignature(signatureBase64, pubKey, JSON.stringify(
        {
            task_id,
            task_history_id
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
        const tasksHelper = new TasksHelper();
        const userHelper = new UserHelper(user.id);
        const check = await tasksHelper.checkTaskCompletion(task_id, user.id);

        if (check.isCompleted) {
            const alreadyClaimed = await tasksHelper.checkAlreadyClaimed(task_history_id);
            if (!alreadyClaimed.status) {
                const rewardType = check.task?.reward_type.split("+");
                const rewardValue = check.task.reward_value.split("+");

                for (const type in rewardType) {
                    switch (rewardType[type]) {
                        case 'FREE_TICKET':
                            await userHelper.addFreeTicket(Number(rewardValue[type]));
                            break;
                        case 'DISCOUNT':
                            await userHelper.addDiscount(Number(rewardValue[type]));
                            break;
                        case 'WPTS':
                            await userHelper.addWPTS(Number(rewardValue[type]));
                            break;
                        default:
                            break;
                    }
                }

                await tasksHelper.claimTaskStatus(task_history_id, user.id);
                reply.send(
                    responseObject({
                        status: 'ok',
                        rewardType: check.task?.reward_type,
                        rewardValue: check.task?.reward_value
                    })
                )
            } else {
                reply.code(400).send(
                    responseObject(alreadyClaimed.msg, false)
                )
            }
        } else {
            reply.code(400).send(
                responseObject(check.msg, false)
            )
        }
    } catch (error) {
        console.error('Error processing task completion:', error);
        reply.code(500).send(responseObject('internal server error', false));
    } finally {
        userLocks.delete(user.id);
    }
}