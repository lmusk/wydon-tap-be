import { Type, Static } from '@sinclair/typebox'

import { headersSchema } from '../../headers.schema'

export const gameGetInfoBodySchema = Type.Object(
    {},
    {
        required: [],
        $id: 'gameGetInfoBodySchema'
    }
)

export const gameGetInfoRequestSchema = {
    body: gameGetInfoBodySchema,
    headers: headersSchema
}

export default gameGetInfoRequestSchema
export type GameGetInfoBodyType = Static<typeof gameGetInfoBodySchema>
