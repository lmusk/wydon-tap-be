import { Type, Static } from '@sinclair/typebox'

import { headersSchema } from '../../headers.schema'

export const ticketGetListBodySchema = Type.Object(
    {},
    {
        required: [],
        $id: 'ticketGetListBodySchema'
    }
)

export const ticketGetListRequestSchema = {
    body: ticketGetListBodySchema,
    headers: headersSchema
}

export default ticketGetListRequestSchema
export type TicketGetListBodyType = Static<typeof ticketGetListBodySchema>
