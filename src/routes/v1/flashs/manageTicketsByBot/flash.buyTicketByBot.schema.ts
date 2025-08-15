import { Type, Static } from '@sinclair/typebox'

import { headersSchema } from '../../headers.schema'

export const flashBuyTicketByBotBodySchema = Type.Object(
    {
        userTgId:Type.Number(),
        flashId: Type.String(),
        count: Type.Number(),
        tx: Type.String(),
        activeFreeticket: Type.Number(),
        activeDiscount: Type.Boolean(),
        type: Type.String()
    },
    {
        required: ['userTgId','flashId', 'count', 'tx', 'type'],
        $id: 'flashBuyTicketByBotBodySchema'
    }
)

export const flashBuyTicketByBotRequestSchema = {
    body: flashBuyTicketByBotBodySchema,
    headers: headersSchema
}

export default flashBuyTicketByBotRequestSchema
export type FlashBuyTicketByBotBodyType = Static<typeof flashBuyTicketByBotBodySchema>
