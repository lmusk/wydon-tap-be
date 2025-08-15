import { FastifyReply } from "fastify";
import { WydonRequest } from "../../headers.schema";
import { GameGetInfoBodyType } from "./dashGame.getInfo.schema";
import { getLaunchParams } from "../../../../utils/authorize";
import GameHelper from "../../../../helpers/GameHelper";
import { responseObject } from "../../../../utils/responseUtils";

export async function getInfo(request: WydonRequest<GameGetInfoBodyType>, reply: FastifyReply) {
    try {
        const launchParam = getLaunchParams(request.headers['launch-params'])
        const userTgid = launchParam.id

        const gameHelper = new GameHelper(userTgid);

        const userData = await gameHelper.get();

        reply.send(responseObject({ dashLevel: userData.dash_level }));
    } catch (error) {
        console.log(error)
        request.server.log.error(error)
        reply.send(error)
    }
}