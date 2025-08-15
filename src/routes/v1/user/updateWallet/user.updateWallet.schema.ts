import { Type, Static } from '@sinclair/typebox'

import { headersSchema } from '../../headers.schema'

export const userUpdateWalletBodySchema = Type.Object(
    {
        wallet: Type.String()
    },
    {
        required: ['wallet'],
        $id: 'userUpdateWalletBodySchema'
    }
)

export const userUpdateWalletRequestSchema = {
    body: userUpdateWalletBodySchema,
    headers: headersSchema
}

export default userUpdateWalletRequestSchema
export type UserUpdateWalletBodyType = Static<typeof userUpdateWalletBodySchema>
