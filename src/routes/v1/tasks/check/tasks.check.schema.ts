import { Type, Static } from '@sinclair/typebox'

import { headersSchema } from '../../headers.schema'

export const tasksCheckBodySchema = Type.Object(
    {
        id: Type.Number(),
        signatureBase64: Type.String(),
        pubKey: Type.String()
    },
    { required: ['id', 'signatureBase64', 'pubKey'], $id: 'tasksCheckBodySchema' }
)

export const tasksCheckRequestSchema = {
    body: tasksCheckBodySchema,
    headers: headersSchema
}

export default tasksCheckRequestSchema
export type TasksCheckBodyType = Static<typeof tasksCheckBodySchema>
