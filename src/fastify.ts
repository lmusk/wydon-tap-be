import cors from '@fastify/cors'
import formbody from '@fastify/formbody'
import multipart from '@fastify/multipart'
import Fastify, { FastifyInstance, FastifyReply } from 'fastify'
import rawBody from 'fastify-raw-body'
import fastifyIO from 'fastify-socket.io'
// import fastifyHidePoweredBy from 'fastify-hide-powered-by'

import { WydonRequest } from './routes/v1/headers.schema'
import { SocketServer } from './socket/events'

export function setupFastify(): FastifyInstance {
    const fastify: FastifyInstance = Fastify({
        // logger: {
        //     level: 'info',
        //     transport: {
        //         target: 'pino-pretty',
        //         options: {
        //             translateTime: 'HH:MM:ss Z',
        //             ignore: 'pid,hostname'
        //         }
        //     }
        // },

        connectionTimeout: 30000,
        requestTimeout: 30000,

        ignoreTrailingSlash: true,
        ignoreDuplicateSlashes: true,
        caseSensitive: false
    })

    fastify.register(rawBody, {
        field: 'rawBody', // change the default request.rawBody property name
        global: false, // add the rawBody to every request. **Default true**
        encoding: 'utf8', // set it to false to set rawBody as a Buffer **Default utf8**
        runFirst: true, // get the body before any preParsing hook change/uncompress it. **Default false**
        routes: [] // array of routes, **`global`** will be ignored, wildcard routes not supported
    })

    // Apply rate limiting
    fastify.register(import('@fastify/rate-limit'), {
        max: 8,
        timeWindow: '1 second'
    })

    fastify.register(formbody)
    // fastify.register(cors, {
    //     origin: true
    // })

    const allowedOrigins = ['https://wydon-tap-fe-dev.pages.dev', 'https://miniapp.wydon.io', 'https://wydon-tap-fe-prod.pages.dev', 'https://wydon-tap-fe-b4n.pages.dev', 'http://localhost:5173', 'http://192.168.133.168:5173']

    fastify.register(cors, {
        origin: (origin, callback) => {
            // Allow requests with no origin (like mobile apps or curl requests)
            if (!origin || allowedOrigins.indexOf(origin) !== -1) {
                callback(null, true) // Allow the request
            } else {
                callback(new Error('Not allowed by CORS'), false) // Reject the request
            }
        }
    })

    fastify.register(multipart, {
        attachFieldsToBody: true,
        limits: {
            fieldNameSize: 100,
            fieldSize: 100,
            fields: 10,
            fileSize: 50e6,
            files: 1,
            headerPairs: 2000,
            parts: 1000
        }
    })

    fastify.setErrorHandler((error, request, reply) => {
        if (error instanceof Fastify.errorCodes.FST_ERR_BAD_STATUS_CODE) {
            //logger.error(error)
            console.error(error)
            reply.status(500).send({ ok: false })

            return
        }

        reply.code(Number(error.code) || 500).send({
            statusCode: Number(error.statusCode) || 500,
            error: 'Internal Server Error'
        })
    })

    // fastify.register(routeV1, { prefix: "/v1" });

    fastify.register(fastifyIO, { cors: { origin: '*' } })
    // fastify.register(fastifyHidePoweredBy)

    fastify.addSchema({
        $id: 'headersSchema',
        type: 'object',
        required: ['launch-params'],
        properties: {
            'launch-params': { type: 'string' }
        }
    })

    fastify.route({
        method: 'GET',
        url: '/health',
        schema: { headers: {} },
        handler: function (_request, reply) {
            reply.send({ status: 'ok' })
        }
    })

    return fastify
}

declare module 'fastify' {
    interface FastifyInstance {
        io: SocketServer
    }
}

export type FastifyContextType = {
    fastify: FastifyInstance
}

export type FastifyHandlerType<T, P = {}> = (request: WydonRequest<T, P>, reply: FastifyReply) => Promise<void>

export type FastifyHandlerWithContextType<T, P = {}> = (
    request: WydonRequest<T, P>,
    reply: FastifyReply,
    context: FastifyContextType
) => Promise<void>

export function handlerWithContext<T, P = {}>(
    handler: FastifyHandlerWithContextType<T, P>,
    context: FastifyContextType
) {
    return async (request: WydonRequest<T, P>, reply: FastifyReply) => {
        return handler(request, reply, context)
    }
}
