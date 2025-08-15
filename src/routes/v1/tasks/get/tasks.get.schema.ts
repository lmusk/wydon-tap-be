import { Type, Static } from '@sinclair/typebox'

import { headersSchema } from '../../headers.schema'

export const tasksGetBodySchema = Type.Object(
    {
        taskType: Type.String()
    },
    { required: ['taskType'], $id: 'tasksGetBodySchema' })

export const tasksGetRequestSchema = {
    body: tasksGetBodySchema,
    headers: headersSchema
}

export default tasksGetRequestSchema
export type TasksGetBodyType = Static<typeof tasksGetBodySchema>
