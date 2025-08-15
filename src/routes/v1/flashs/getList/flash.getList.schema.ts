import { Type, Static } from '@sinclair/typebox'

import { headersSchema } from '../../headers.schema'

export const flashGetListBodySchema = Type.Object(
    {},
    {
        required: [],
        $id: 'flashGetListBodySchema'
    }
)

export const flashGetListRequestSchema = {
    body: flashGetListBodySchema,
    headers: headersSchema
}

export default flashGetListRequestSchema
export type FlashGetListBodyType = Static<typeof flashGetListBodySchema>
