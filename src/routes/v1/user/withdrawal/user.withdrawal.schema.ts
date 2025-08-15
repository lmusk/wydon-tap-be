import { Type, Static } from '@sinclair/typebox'

import { headersSchema } from '../../headers.schema'

export const userWithdrawalBodySchema = Type.Object(
    {
        token: Type.String(),
        amount: Type.Number(),
        cryptoNetwork: Type.String(),
        cryptoAddress: Type.String()
    },
    {
        required: ['token', 'amount', 'cryptoNetwork', 'cryptoAddress'],
        $id: 'userWithdrawalBodySchema'
    }
)

export const userWithdrawalRequestSchema = {
    body: userWithdrawalBodySchema,
    headers: headersSchema
}

export default userWithdrawalRequestSchema
export type UserWithdrawalBodyType = Static<typeof userWithdrawalBodySchema>
