import { Static, Type } from '@sinclair/typebox'

import { headersSchema } from '../../headers.schema'

const exchangeGetRateRequestBodySchema = Type.Object({}, { required: [], $id: 'exchangeGetRateRequestBodySchema' })

export const exchangeGetRateRequestSchema = {
    body: exchangeGetRateRequestBodySchema,
    headers: headersSchema
}

export default exchangeGetRateRequestSchema
export type ExchangeGetRateRequestBody = Static<typeof exchangeGetRateRequestBodySchema>
