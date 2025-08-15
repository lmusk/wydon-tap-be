import { Type, Static } from '@sinclair/typebox'

import { headersSchema } from '../../headers.schema'

export const flashTicketEventBodySchema = Type.Object(
    {
        status: Type.String(),
        message: Type.String(),
        photoUrl:Type.String(),
        flash_id:Type.String()
    },
    {
        required: ['status'],
        $id: 'flashTicketEventBodySchema'
    }
)

export const flashBuyTicketRequestSchema = {
    body: flashTicketEventBodySchema,
    headers: headersSchema
}

export default flashBuyTicketRequestSchema
export type FlashTicketEventBodyType = Static<typeof flashTicketEventBodySchema>
