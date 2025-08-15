import { Type, Static } from '@sinclair/typebox'

import { headersSchema } from '../../headers.schema'

export const getFlashesBodySchema = Type.Object(
    {
        latestFlash: Type.Number() || null,
        flashId: Type.String() || null
    },
    {
        required: ['latestFlash', 'flashId'],
        $id: 'getFlashesBodySchema'
    }
)

export const getFlashesRequestSchema = {
    body: getFlashesBodySchema,
    headers: headersSchema
}

export default getFlashesRequestSchema
export type GetFlashesBodyType = Static<typeof getFlashesBodySchema>