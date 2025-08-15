import { FastifyReply } from "fastify";
import { WydonRequest } from "../../headers.schema";
import { GetFlashesBodyType } from "./mlm.getFlashes.schema";
import FlashsHelper from "../../../../helpers/FlashHelper";
import { responseObject } from "../../../../utils/responseUtils";

export async function getFlashes(request: WydonRequest<GetFlashesBodyType>, reply: FastifyReply) {
    try {
        const flashHelper = new FlashsHelper();

        const { latestFlash, flashId } = request.body;
        let endTime = latestFlash;
        if (!latestFlash) endTime = 1738270800
        const flashes = await flashHelper.getEndedFlashes(endTime, flashId);

        reply.send(responseObject({ status: true, flashes }));

    } catch (error) {
        console.log(error)
        request.server.log.error(error)
        reply.send(error)
    }
}