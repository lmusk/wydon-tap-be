import { Type, Static } from '@sinclair/typebox'

import { headersSchema } from '../../headers.schema'

export const flashReserveTicketBodySchema = Type.Object(
    {
        flash_id:Type.String(),
        count:Type.Number()
    },
    {
        required: [],
        $id: 'flashReserveTicketBodySchema'
    }
)

export const flashReserveRequestSchema = {
    body: flashReserveTicketBodySchema,
    headers: headersSchema
}

export default flashReserveRequestSchema
export type FlashReserveTicketBodyType = Static<typeof flashReserveTicketBodySchema>
