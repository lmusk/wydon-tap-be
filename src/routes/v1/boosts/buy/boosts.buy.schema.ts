import { Static, Type } from '@sinclair/typebox'

import { headersSchema } from '../../headers.schema'

const boostsBuyRequestBodySchema = Type.Object(
    {
        boost: Type.String()
    },
    { required: ['boost'], $id: 'boostsBuyRequestBodySchema' }
)

export const boostsBuyRequestSchema = {
    body: boostsBuyRequestBodySchema,
    headers: headersSchema
}

export default boostsBuyRequestSchema
export type BoostsBuyRequestBody = Static<typeof boostsBuyRequestBodySchema>
