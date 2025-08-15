import { FastifyReply } from "fastify";
import { WydonRequest } from "../../headers.schema";
import { GameUpdateInfoBodyType } from "./dashGame.updateInfo.schema";
import { getLaunchParams } from "../../../../utils/authorize";
import GameHelper from "../../../../helpers/GameHelper";
import { responseObject } from "../../../../utils/responseUtils";
import UserHelper from "../../../../helpers/UserHelper";
import { RewardByLevel } from "../../../../utils/rewardBylevel";
import { decryptData, verifySignature } from "../../../../utils/utils";
import { config } from "../../../../config";

export async function updateInfo(request: WydonRequest<GameUpdateInfoBodyType>, reply: FastifyReply) {
    try {
        const { encryptedData, signatureBase64, pubKey } = request.body;
        const X_Time = request.headers['x-timestamp'];
        const decryptedData = decryptData(encryptedData, config.secretKey);
        const { currentLevel } = JSON.parse(decryptedData);

        const launchParam = getLaunchParams(request.headers['launch-params'])
        const userTgid = launchParam.id

        const timeValid = Number(X_Time) + 10000 > new Date().valueOf();
        const isValid = verifySignature(signatureBase64, pubKey, JSON.stringify(
            {
                currentLevel
            }));
        if (!isValid || !timeValid) {
            console.log(userTgid, 'reached level Signature error ', currentLevel, isValid, timeValid)
            return reply.send(
                responseObject({
                    status: false,
                    err: 'Invalid Signature!'
                })
            )
        }

        const gameHelper = new GameHelper(userTgid);
        const userHelper = new UserHelper(userTgid);

        const userData = await gameHelper.get();
        if (currentLevel > config.dashMaxLevel) {
            console.log(userTgid, 'reached max level ', currentLevel);
            return reply.send(responseObject({
                status: false,
                err: 'Invalid level!'
            }))
        }
        if (userData.dash_level >= currentLevel) {
            console.log(userTgid, 'reached level duplicated ', currentLevel)
            return reply.send(responseObject({ status: true }));
        }

        await gameHelper.updateLevel(currentLevel, 'dash_level');
        if (RewardByLevel[currentLevel - 1].wpts > 0) {
            await userHelper.addWPTS(RewardByLevel[currentLevel - 1].wpts);
        }

        if (RewardByLevel[currentLevel - 1].free_tickets > 0) {
            const user = await userHelper.get();
            await userHelper.set({ freeticket: user.freeticket + RewardByLevel[currentLevel - 1].free_tickets })
        }

        console.log(userTgid, 'reached level succeed ', currentLevel)
        reply.send(responseObject({ status: true, wpts: RewardByLevel[currentLevel - 1].wpts, free_tickets: RewardByLevel[currentLevel - 1].free_tickets }));
    } catch (error) {
        console.log(error)
        request.server.log.error(error)
        reply.send(error)
    }
}