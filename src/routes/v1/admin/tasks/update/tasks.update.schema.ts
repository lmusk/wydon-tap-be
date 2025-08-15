import { Static, Type } from '@sinclair/typebox'

import { headersSchema } from '../../../headers.schema'

const updateTasksRequestBodySchema = Type.Object(
    {
        award: Type.Number(),
        title: Type.String(),
        channelAddress: Type.Optional(
            Type.String({
                pattern: '^@[A-Za-z0-9_]+$'
            })
        ),
        link: Type.Optional(
            Type.String({
                pattern: '^(?:https?:\\/\\/)?(?:\\w+\\.)?[a-zA-Z0-9-]+\\.[a-zA-Z]{2,}(?:\\/\\S*)?$'
            })
        ),
        id: Type.Optional(Type.Number())
    },
    {
        required: ['award', 'title'],
        $id: 'updateTasksRequestBodySchema'
    }
)

export const updateTasksRequestSchema = {
    body: updateTasksRequestBodySchema,
    headers: headersSchema
}

export default updateTasksRequestSchema
export type UpdateTasksRequestBody = Static<typeof updateTasksRequestBodySchema>
