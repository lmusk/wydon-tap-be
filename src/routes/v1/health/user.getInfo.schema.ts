import { Type, Static } from '@sinclair/typebox'

import { headersSchema } from '../headers.schema'

export const healthBodySchema = Type.Object(
    {},
    {
        required: [],
        $id: 'healthBodySchema'
    }
)

export const healthRequestSchema = {
    body: healthBodySchema,
    headers: headersSchema
}

export default healthRequestSchema
export type HealthBodyType = Static<typeof healthBodySchema>
