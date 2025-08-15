import { FastifyReply } from 'fastify'

import FlashHelper from '../../../../helpers/FlashHelper.js'
import TicketHelper from '../../../../helpers/TicketHelper.js'
import { getLaunchParams } from '../../../../utils/authorize.js'
import { responseObject } from '../../../../utils/responseUtils.js'
import { WydonRequest } from '../../headers.schema.js'

import { FlashGetListBodyType } from './flash.getList.schema.js'
import { flashes } from '@prisma/client'

export async function getList(request: WydonRequest<FlashGetListBodyType>, reply: FastifyReply) {
    try {
        const launchParam = getLaunchParams(request.headers['launch-params'])
        const userTgid = launchParam.id
        const flashHelper = new FlashHelper()
        const result = await flashHelper.getFlashes()
        const openFlashes = await fetchData(result.openFlashes, userTgid)
        const endFlashes = await fetchData(result.endFlashes, userTgid)
        reply.send(responseObject({ openFlashes, endFlashes }))
    } catch (error) {
        console.log(error)
        request.server.log.error(error)
        reply.send(error)
    }
}

const fetchData = async (data: flashes[], userTgid: string) => {
    const rdata = []
    for (const item of data) {
        const oneItem = {
            flash_id: item.flash_id,
            title: item.title,
            descr: item.descr,
            imgs: item.imgs,
            winmov: item.winmov,
            ticknum: item.ticknum,
            buylimit: item.buylimit,
            estprice: item.estprice,
            type: item.type,
            draw_param: item.draw_param,
            flash_color: item.flash_color,
            winner_num: item.winner_num,
            winner_prize: item.winner_prize,
            winner_tickets: item.winner_tickets,
            paymethod: item.paymethod,
            startdate: item.startdate,
            enddate: item.enddate,
            openstatus: item.openstatus,
            username: item.username,
            unsold: 0,
            sold: 0,
            available: 0
        }
        const { unsold, sold, available } = await TicketHelper.getUnSoldCountOfFlash(item.flash_id, userTgid, String(item.openstatus))

        oneItem.unsold = unsold
        oneItem.sold = sold
        oneItem.available = available

        rdata.push(oneItem)
    }

    return rdata
}
