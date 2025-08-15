import { Static, Type } from '@sinclair/typebox'

import { headersSchema } from '../../../headers.schema'

const deleteTaskRequestBodySchema = Type.Object(
    {
        id: Type.Number()
    },
    { required: ['id'], $id: 'deleteTaskRequestBodySchema' }
)

export const deleteTaskRequestSchema = {
    body: deleteTaskRequestBodySchema,
    headers: headersSchema
}

export default deleteTaskRequestSchema
export type DeleteTaskRequestBody = Static<typeof deleteTaskRequestBodySchema>
