import { Type, Static } from '@sinclair/typebox'

import { headersSchema } from '../../headers.schema'

export const tasksClaimRewardBodySchema = Type.Object(
    {
        signatureBase64: Type.String(),
        pubKey: Type.String(),
        encryptedData:Type.String()
    },
    { required: ['task_id', 'task_history_id', 'signatureBase64', 'pubKey'], $id: 'tasksClaimRewardBodySchema' })

export const tasksClaimRewardRequestSchema = {
    body: tasksClaimRewardBodySchema,
    headers: headersSchema
}

export default tasksClaimRewardRequestSchema
export type TasksClaimRewardBodyType = Static<typeof tasksClaimRewardBodySchema>
