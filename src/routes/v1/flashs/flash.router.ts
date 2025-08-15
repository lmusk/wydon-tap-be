import { FastifyInstance } from 'fastify'

import * as handlers from './flash.handlers'
import * as schemas from './flash.schemas'

async function flashRouter(fastify: FastifyInstance) {
    fastify.post(
        '/flashs/getList',
        {
            schema: schemas.flashGetListBodySchema
        },
        handlers.getList
    )
    fastify.post(
        '/flashs/reserveTicket',
        {
            schema: schemas.flashGetListBodySchema
        },
        handlers.reserveTicket
    )
    fastify.post(
        '/flashs/buyTicket',
        {
            schema: schemas.flashBuyTicketBodySchema
        },
        handlers.buyTicket
    )
    fastify.post(
        '/flashs/buyTicketByBot',
        handlers.buyTicketByBot
    )
    fastify.post(
        '/flashs/addFreeTickets',
        handlers.addFreeTickets
    )
    fastify.post('/flashs/ticketEvent', handlers.ticketEvent)
}

export default flashRouter
