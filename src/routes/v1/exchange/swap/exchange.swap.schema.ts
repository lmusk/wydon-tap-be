import { Type, Static } from '@sinclair/typebox'

import { headersSchema } from '../../headers.schema'

export const exchangeSwapBodySchema = Type.Object(
    {
        usdtCount: Type.Number()
    },
    { required: ['usdtCount'], $id: 'exchangeSwapBodySchema' }
)

export const exchangeSwapRequestSchema = {
    body: exchangeSwapBodySchema,
    headers: headersSchema
}

export default exchangeSwapRequestSchema
export type ExchangeSwapBodyType = Static<typeof exchangeSwapBodySchema>
