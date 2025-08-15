import { FastifyReply } from "fastify";
import { WydonRequest } from "../../headers.schema";
import { CheckUserBodyType } from "./mlm.checkUser.schema";
import UserHelper from "../../../../helpers/UserHelper";
import { responseObject } from "../../../../utils/responseUtils";
import { redisClient } from '../../../../helpers/db.js'

export async function checkUser(request: WydonRequest<CheckUserBodyType>, reply: FastifyReply) {
    try {
        const { telegramId, inviteTgId, referralCodeUser } = request.body;
        const userHelper = new UserHelper(Number(telegramId));
        const isRegistered = await userHelper.isRegistered();
        if (!isRegistered) {
            await userHelper.register(Number(inviteTgId), 'en');
        } else {
            const user = await userHelper.getSelf();
            if (user.invitedTgId !== inviteTgId) {
                await userHelper.set({ invitedTgId: inviteTgId });
            }
        }
        await redisClient.set(`referral:${telegramId}`, String(referralCodeUser))

        reply.send(responseObject({ status: true }));
    } catch (error) {
        console.log(error)
        request.server.log.error(error)
        reply.send(error)
    }
}