import { Type, Static } from '@sinclair/typebox'

import { headersSchema } from '../../headers.schema'

export const checkUserBodySchema = Type.Object(
    {
        telegramId: Type.String() | Type.Number(),
        inviteTgId: Type.String() | Type.Number()
    },
    {
        required: ['telegramId','inviteTgId'],
        $id: 'checkUserBodySchema'
    }
)

export const checkUserRequestSchema = {
    body: checkUserBodySchema,
    headers: headersSchema
}

export default checkUserRequestSchema
export type CheckUserBodyType = Static<typeof checkUserBodySchema>