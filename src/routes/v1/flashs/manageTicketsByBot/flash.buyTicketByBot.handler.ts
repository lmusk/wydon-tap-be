import { FastifyReply } from "fastify";
import { WydonRequest } from "../../headers.schema";
import { FlashBuyTicketByBotBodyType } from "./flash.buyTicketByBot.schema";
import UserHelper from "../../../../helpers/UserHelper";
import { responseObject } from "../../../../utils/responseUtils";
import FlashsHelper from "../../../../helpers/FlashHelper";
import TrxHelper from "../../../../helpers/TrxHistoryHelper";
import TicketHelper from "../../../../helpers/TicketHelper";

const getTotalAmount = (
    estprice: number,
    count: number,
    activeFreeticket: number,
    activeDiscount: boolean,
    discount: number
) => {
    let _amount = 0
    let _count = count

    if (activeFreeticket) {
        _count -= activeFreeticket
    }
    if (activeDiscount) {
        if (_count > 0) {
            _amount = estprice * (_count > 1 ? _count - 1 : 0)
            _amount += (estprice * (100 - discount)) / 100
        }
    } else {
        _amount = estprice * _count
    }
    return _amount
}

export async function buyTicketByBot(request: WydonRequest<FlashBuyTicketByBotBodyType>, reply: FastifyReply) {
    const { userTgId, flashId, count, tx, type } = request.body

    try {
        const userHelper = new UserHelper(userTgId)
        const flashHelper = new FlashsHelper()
        const trxHelper = new TrxHelper()

        let payAmount = 0;

        const user = await userHelper.get()
        if (!user.wallet) {
            reply.send(
                responseObject({
                    status: false,
                    err: 'Error: Tickets accreditation failed'
                })
            )
            return
        }

        const flash = await flashHelper.getFlash(flashId)
        if (!flash || flash.openstatus !== 'open') {
            reply.send(
                responseObject({
                    status: false,
                    err: 'Error: Tickets accreditation failed'
                })
            )
            return
        }

        const totalAmount = getTotalAmount(
            Number(flash.estprice),
            count,
            0,
            false,
            user.discount
        )

        if (type === 'wpts') {
            const wptsAmount = (totalAmount / Number(flash.estprice)) * 30000
            payAmount = wptsAmount;
            await userHelper.reduceWPTS(wptsAmount)
        } else {
            const trxCheck = await trxHelper.checkValidTx(tx)
            if (trxCheck) {
                reply.send(responseObject({ status: false, err: 'Error: Invalied Transaction Hash!' }))
                return
            }
        }

        const { sold, available, unsoldTickets } = await TicketHelper.getUnSoldCountOfBuy(flash.flash_id, String(userTgId), count)
        const buyLimit = Number(flash.buylimit)
        const maxValue = buyLimit - sold > 0 ? (available > buyLimit - sold ? buyLimit - sold : available) : 0
        if (count > maxValue) {
            reply.send(
                responseObject({
                    status: false,
                    err: 'Limit exceeded'
                })
            )
            return
        }

        const timestamp = new Date().valueOf()
        for (const item of unsoldTickets) {
            await TicketHelper.sellTicket(flash.flash_id, item.ticket_id, userTgId)
            await trxHelper.saveTicketHistory(
                flash.flash_id,
                item.ticket_id,
                userTgId,
                tx,
                type,
                Number(payAmount),
                timestamp
            )
        }

        await userHelper.addTicketCount(count)

        reply.send(
            responseObject({
                status: true,
                msg: 'Tickets added successfully to the user'
            })
        )
    } catch (error) {
        reply.send(
            responseObject({
                status: false,
                err: 'Interval Server Error'
            })
        )
    }
}

