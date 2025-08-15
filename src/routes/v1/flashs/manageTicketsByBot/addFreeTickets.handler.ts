import { FastifyReply } from "fastify";
import { WydonRequest } from "../../headers.schema";
import { AddFreeTicketsBodyType } from "./addFreeTickets.schema";
import UserHelper from "../../../../helpers/UserHelper";
import { responseObject } from "../../../../utils/responseUtils";

export async function addFreeTickets(request: WydonRequest<AddFreeTicketsBodyType>, reply: FastifyReply) {
    try {
        const { userTgId, count } = request.body
        const userHelper = new UserHelper(userTgId);
        const { freeticket } = await userHelper.get();

        await userHelper.setFreeticket(Number(freeticket) + Number(count));

        reply.send(
            responseObject({
                status: true,
                msg: 'Free Tickets Added Successfully'
            })
        )
    } catch (error) {
        reply.send(
            responseObject({
                status: false,
                err: 'Failed to add free tickets'
            })
        )
    }
}