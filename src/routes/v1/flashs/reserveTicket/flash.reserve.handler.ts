import { FastifyReply } from 'fastify'

import { responseObject } from '../../../../utils/responseUtils.js'
import { WydonRequest } from '../../headers.schema.js'

import { FlashReserveTicketBodyType } from './flash.reserve.schema.js'
import TicketHelper from '../../../../helpers/TicketHelper.js'
import { getLaunchParams } from '../../../../utils/authorize.js'
import FlashsHelper from '../../../../helpers/FlashHelper.js'
import SystemHelper from '../../../../helpers/SystemHelper.js'

export async function reserveTicket(request: WydonRequest<FlashReserveTicketBodyType>, reply: FastifyReply) {
    try {
        const launchParam = getLaunchParams(request.headers['launch-params'])
        const userTgid = launchParam.id

        const { flash_id, count } = request.body

        const flashHelper = new FlashsHelper()
        const systemHelper = new SystemHelper();
        const tonPrice = await systemHelper.getTonPrice();
        const flash = await flashHelper.getFlash(flash_id)
        if (!flash) {
            reply.send(
                responseObject({
                    status: false,
                    err: 'Wrong flash id'
                })
            )
            return
        }

        const { sold, available } = await TicketHelper.getUnSoldCountOfReserve(flash_id, userTgid)
        const buyLimit = Number(flash.buylimit)
        const maxValue = buyLimit - sold > 0 ? (available > buyLimit - sold ? buyLimit - sold : available) : 0

        if (count > maxValue) {
            reply.send(
                responseObject({
                    status: false,
                    err: 'There are no available tickets for you'
                })
            )
            return
        }

        const reserveTickets = await TicketHelper.ticketReserve(flash_id, count, 'free', 'reserved')
        if (reserveTickets) {
            reply.send(
                responseObject({
                    status: true,
                    price: tonPrice
                })
            )
        } else {
            reply.send(responseObject({
                status: false,
                err: 'No enough ticket'
            }))
        }
    } catch (error: any) {
        request.server.log.error(error)
        reply.send(responseObject({
            status: false,
            err: error.message
        }))
    }
}
