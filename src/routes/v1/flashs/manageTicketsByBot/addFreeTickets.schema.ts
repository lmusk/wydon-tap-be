import { Type, Static } from '@sinclair/typebox'

import { headersSchema } from '../../headers.schema'

export const addFreeTicketsBodySchema = Type.Object(
    {
        userTgId:Type.Number(),
        count:Type.Number()
    },
    {
        required: ['userTgId', 'count',],
        $id: 'addFreeTicketsBodySchema'
    }
)

export const addFreeTicketsRequestSchema = {
    body: addFreeTicketsBodySchema,
    headers: headersSchema
}

export default addFreeTicketsRequestSchema
export type AddFreeTicketsBodyType = Static<typeof addFreeTicketsBodySchema>
