import { FastifyReply } from "fastify";
import { WydonRequest } from "../../headers.schema";
import FlashsHelper from "../../../../helpers/FlashHelper";
import { responseObject } from "../../../../utils/responseUtils";
import { GetTicketHistoryByFlashIdBodyType } from "./mlm.getTicketHistoryByFlash.schema";
import TicketHelper from "../../../../helpers/TicketHelper";
import SystemHelper from "../../../../helpers/SystemHelper";

export async function getTicketHistoryByFlashId(request: WydonRequest<GetTicketHistoryByFlashIdBodyType>, reply: FastifyReply) {
    try {
        const { flashId } = request.body;
        const systemHelper = new SystemHelper();
        const flashHelper = new FlashsHelper();
        const flash = await flashHelper.getFlash(flashId);
        if (!flash) return reply.send("Invalid Flash Id");
        const { soldAmounts, soldCount } = await TicketHelper.getUsdtTonAmounts(flashId);
        const tonPrice = await systemHelper.getTonPrice();

        const ReferralSoldTicketBy = soldAmounts
            .map(item => ({
                "TgramId": item.sold_to,
                "RefUrl": item.invitedTgId,
                TotalPaidCount: item.total_count,
                FreeCount: item.free_count,
                "TotalUserPaidAmount": item.total_usdt + (item.total_ton / Number(tonPrice))
            }));

        const data = {
            EventStartingDate: flash.startdate,
            EventClosingDate: flash.enddate,
            EventId: flash.flash_id,
            EventByType: flash.type,
            TotalTicketQtyByEvent: flash.ticknum,
            TotalSoldTicketByEvent: Number(soldCount),
            PricePerTicket: flash.estprice,
            ReferralSoldTicketBy
        }

        reply.send(responseObject({ status: true, data }));

    } catch (error) {
        console.log(error)
        request.server.log.error(error)
        reply.send(error)
    }
}