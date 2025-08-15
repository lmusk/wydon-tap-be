import { FastifyReply } from "fastify";
import { WydonRequest } from "../../headers.schema";
import { GameGetRewardBodyType } from "./dashgame.getReward.schema";
import { responseObject } from "../../../../utils/responseUtils";
import { RewardByLevel } from "../../../../utils/rewardBylevel";
import { decryptData, verifySignature } from "../../../../utils/utils";
import { getLaunchParams } from "../../../../utils/authorize";
import { config } from "../../../../config";

const userLocks = new Map();

export async function getReward(request: WydonRequest<GameGetRewardBodyType>, reply: FastifyReply) {
    const user = getLaunchParams(request.headers['launch-params'])
    try {
        const { encryptedData, signatureBase64, pubKey } = request.body;
        const decryptedData = decryptData(encryptedData, config.secretKey);
        const { level } = JSON.parse(decryptedData);

        const X_Time = request.headers['x-timestamp'];

        const timeValid = Number(X_Time) + 20000 > new Date().valueOf();
        const isValid = verifySignature(signatureBase64, pubKey, JSON.stringify(
            {
                level
            }));

        console.log("timeValid:", timeValid, "isValid:", isValid, level);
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

        const rewards = RewardByLevel[level - 1];

        reply.send(responseObject({ rewards }));
    } catch (error) {
        console.log(error)
        request.server.log.error(error)
        reply.send(error)
    } finally {
        userLocks.delete(user.id);
    }
}