import { Static, Type } from '@sinclair/typebox'
import { FastifyRequest } from 'fastify'

export const headersSchema = Type.Ref(
    Type.Object(
        {
            'content-type': Type.String({ enum: ['application/json'] }),
            'launch-params': Type.String(),
            'x-timestamp': Type.String()
        },
        { $id: 'headersSchema' }
    )
)

export type HeadersSchema = Static<typeof headersSchema>

export type WydonRequest<T, P = {}> = FastifyRequest<{
    Body: T
    Headers: HeadersSchema
    Params: P extends undefined ? {} : P
}>
