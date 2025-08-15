import axios from 'axios'
import { FastifyReply } from 'fastify'

import { fastify } from '../../../..'
import { CREATE_FLASH, END_FLASH } from '../../../../socket/events'
import { WydonRequest } from '../../headers.schema'

import { FlashTicketEventBodyType } from './flash.ticketEvent.schema'

export const ticketEvent = async (request: WydonRequest<FlashTicketEventBodyType>, reply: FastifyReply) => {
    const { status, message, photoUrl, flash_id } = request.body
    const { io } = fastify
    if (status === 'end') {
        await axios.post(`${process.env.USER_BOT_URL}/send-notification`, { message, photoUrl, inlineButton: false })
        io.emit(END_FLASH, flash_id)
    }
    reply.status(200).send(true)
}
export const openTicketEvent = () => {
    const { io } = fastify
    io.emit(CREATE_FLASH)
}
