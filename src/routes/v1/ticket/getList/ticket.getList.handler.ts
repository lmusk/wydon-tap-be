import { FastifyReply } from 'fastify'

import FlashHelper from '../../../../helpers/FlashHelper.js'
import TrxHistoryHelper from '../../../../helpers/TrxHistoryHelper.js'
import { getLaunchParams } from '../../../../utils/authorize.js'
import { responseObject } from '../../../../utils/responseUtils.js'
import { WydonRequest } from '../../headers.schema.js'

import { TicketGetListBodyType } from './ticket.getList.schema.js'
import TicketHelper from '../../../../helpers/TicketHelper.js'

export async function getList(request: WydonRequest<TicketGetListBodyType>, reply: FastifyReply) {
    try {
        const launchParam = getLaunchParams(request.headers['launch-params'])
        const userTgid = launchParam.id
        const trxHelper = new TrxHistoryHelper()
        const flashHelper = new FlashHelper()

        const ticketList = await trxHelper.getTicketHistory(userTgid)
        const flashIds: string[] = []
        for (const item of ticketList) {
            if (!flashIds.includes(item.flash_id)) {
                flashIds.push(item.flash_id)
            }
        }

        const flashs = await flashHelper.getFlashByIds(flashIds)

        const rdata = []
        for (const item of flashs) {
            const tickets = ticketList.filter((_ticket) => _ticket.flash_id === item.flash_id)
            const soldTicketCount = await TicketHelper.getSoldCountForUser(item.flash_id, userTgid)
            const newItem = {
                ...item,
                tickets,
                soldTicketCount
            }
            rdata.push(newItem)
        }

        reply.send(
            responseObject({
                status: true,
                data: rdata
            })
        )
    } catch (error) {
        console.log(error)
        request.server.log.error(error)
        reply.send(error)
    }
}
