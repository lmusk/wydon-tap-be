import { Type, Static } from '@sinclair/typebox'

import { headersSchema } from '../../headers.schema'

export const friendsGetBodySchema = Type.Object({}, { required: [], $id: 'friendsGetBodySchema' })

export const friendsGetRequestSchema = {
    body: friendsGetBodySchema,
    headers: headersSchema
}

export default friendsGetRequestSchema
export type FriendsGetBodyType = Static<typeof friendsGetBodySchema>
