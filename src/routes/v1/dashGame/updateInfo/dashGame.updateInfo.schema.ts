import { Type, Static } from '@sinclair/typebox'

import { headersSchema } from '../../headers.schema'

export const gameUpdateInfoBodySchema = Type.Object(
    {
        encryptedData: Type.String(),
        signatureBase64: Type.String(),
        pubKey: Type.String()
    },
    {
        required: ['currentLevel','signatureBase64','pubKey'],
        $id: 'gameUpdateInfoBodySchema'
    }
)

export const gameUpdateInfoRequestSchema = {
    body: gameUpdateInfoBodySchema,
    headers: headersSchema
}

export default gameUpdateInfoRequestSchema
export type GameUpdateInfoBodyType = Static<typeof gameUpdateInfoBodySchema>
