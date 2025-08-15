import { Type, Static } from '@sinclair/typebox'

import { headersSchema } from '../../headers.schema'

export const tasksGetNotCompletedBodySchema = Type.Object(
    {},
    { required: [], $id: 'tasksGetNotCompletedBodySchema' })

export const tasksGetNotCompletedRequestSchema = {
    body: tasksGetNotCompletedBodySchema,
    headers: headersSchema
}

export default tasksGetNotCompletedRequestSchema
export type TasksGetNotCompletedBodyType = Static<typeof tasksGetNotCompletedBodySchema>
