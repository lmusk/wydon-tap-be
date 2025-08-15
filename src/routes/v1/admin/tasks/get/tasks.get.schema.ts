import { Static, Type } from '@sinclair/typebox'

import { headersSchema } from '../../../headers.schema'

const getTasksRequestBodySchema = Type.Object({}, { required: [], $id: 'getTasksRequestBodySchema' })

export const getTasksRequestSchema = {
    body: getTasksRequestBodySchema,
    headers: headersSchema
}

export default getTasksRequestSchema
export type GetTasksRequestBody = Static<typeof getTasksRequestBodySchema>
