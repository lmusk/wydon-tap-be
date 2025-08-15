import { Type, Static } from '@sinclair/typebox'

import { headersSchema } from '../../headers.schema'

export const getTicketHistoryByFlashBodySchema = Type.Object(
    {
        flashId: Type.String()
    },
    {
        required: ['flashId'],
        $id: 'getTicketHistoryByFlashBodySchema'
    }
)

export const getTicketHistoryByFlashRequestSchema = {
    body: getTicketHistoryByFlashBodySchema,
    headers: headersSchema
}

export default getTicketHistoryByFlashRequestSchema
export type GetTicketHistoryByFlashIdBodyType = Static<typeof getTicketHistoryByFlashBodySchema>