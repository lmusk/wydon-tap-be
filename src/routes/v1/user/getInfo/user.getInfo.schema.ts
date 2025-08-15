import { Type, Static } from '@sinclair/typebox'

import { headersSchema } from '../../headers.schema'

export const userGetInfoBodySchema = Type.Object(
    {},
    {
        required: [],
        $id: 'userGetInfoBodySchema'
    }
)

export const userGetInfoRequestSchema = {
    body: userGetInfoBodySchema,
    headers: headersSchema
}

export default userGetInfoRequestSchema
export type UserGetInfoBodyType = Static<typeof userGetInfoBodySchema>
