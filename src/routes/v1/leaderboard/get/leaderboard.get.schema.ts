import { Type, Static } from '@sinclair/typebox'

import { headersSchema } from '../../headers.schema'

export const leaderboardGetBodySchema = Type.Object({}, { required: [], $id: 'leaderboardGetBodySchema' })

export const leaderboardGetRequestSchema = {
    body: leaderboardGetBodySchema,
    headers: headersSchema
}

export default leaderboardGetRequestSchema
export type LeaderboardGetBodyType = Static<typeof leaderboardGetBodySchema>
