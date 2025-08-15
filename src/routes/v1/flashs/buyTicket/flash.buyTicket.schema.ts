import { Type, Static } from '@sinclair/typebox'

import { headersSchema } from '../../headers.schema'

export const flashBuyTicketBodySchema = Type.Object(
    {
        id: Type.String(),
        count: Type.Number(),
        tx: Type.String(),
        activeFreeticket: Type.Number(),
        activeDiscount: Type.Boolean(),
        payAmount: Type.Number(),
        type: Type.String(),
        signatureBase64: Type.String(),
        pubKey: Type.String()
    },
    {
        required: ['id', 'count', 'tx', 'type'],
        $id: 'flashBuyTicketBodySchema'
    }
)

export const flashBuyTicketRequestSchema = {
    body: flashBuyTicketBodySchema,
    headers: headersSchema
}

export default flashBuyTicketRequestSchema
export type FlashBuyTicketBodyType = Static<typeof flashBuyTicketBodySchema>
