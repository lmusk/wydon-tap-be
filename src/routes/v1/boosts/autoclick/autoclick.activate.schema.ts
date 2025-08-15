import { Static, Type } from '@sinclair/typebox'

import { headersSchema } from '../../headers.schema'

const autoclickActivateRequestBodySchema = Type.Object(
    {
        duration: Type.Number()
    },
    { required: ['duration'], $id: 'autoclickActivateRequestBodySchema' }
)

export const autoclickActivateRequestSchema = {
    body: autoclickActivateRequestBodySchema,
    headers: headersSchema
}

export default autoclickActivateRequestSchema
export type AutoclickActivateRequestBody = Static<typeof autoclickActivateRequestBodySchema>
