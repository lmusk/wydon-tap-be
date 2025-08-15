import { Type, Static } from '@sinclair/typebox'

import { headersSchema } from '../../headers.schema'

export const statisticsGetBodySchema = Type.Object({}, { required: [], $id: 'statisticsGetBodySchema' })

export const statisticsGetRequestSchema = {
    body: statisticsGetBodySchema,
    headers: headersSchema
}

export default statisticsGetRequestSchema
export type StatisticsGetBodyType = Static<typeof statisticsGetBodySchema>
