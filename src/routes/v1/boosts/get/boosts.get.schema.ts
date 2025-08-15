import { Static, Type } from '@sinclair/typebox'

import { headersSchema } from '../../headers.schema'

const boostsGetRequestBodySchema = Type.Object({}, { required: [], $id: 'boostsGetRequestBodySchema' })

export const boostsGetRequestSchema = {
    body: boostsGetRequestBodySchema,
    headers: headersSchema
}

export default boostsGetRequestSchema
export type BoostsGetRequestBody = Static<typeof boostsGetRequestBodySchema>
