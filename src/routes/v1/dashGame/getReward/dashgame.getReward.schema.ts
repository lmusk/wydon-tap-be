import { Type, Static } from '@sinclair/typebox'

import { headersSchema } from '../../headers.schema'

export const gameGetRewardBodySchema = Type.Object(
    {
        encryptedData: Type.String(),
        signatureBase64: Type.String(),
        pubKey: Type.String()
    },
    {
        required: ['level', 'signatureBase64', 'pubKey'],
        $id: 'gameGetRewardBodySchema'
    }
)

export const gameGetRewardRequestSchema = {
    body: gameGetRewardBodySchema,
    headers: headersSchema
}

export default gameGetRewardRequestSchema
export type GameGetRewardBodyType = Static<typeof gameGetRewardBodySchema>
