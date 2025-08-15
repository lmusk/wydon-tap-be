import { FastifyInstance } from 'fastify'

import { socketAuth } from '../utils/authorize'
import { computeSocketsByUserId } from '../utils/socketsUtils'

import { SocketServer } from './events'
import autoclickEvent from './events/autoclickEvent.js'
import clicksEvent from './events/clicksEvent.js'
import connectSocketEvent from './events/connectSocketEvent'
import disconnectSocketEvent from './events/disconnectSocketEvent.js'
import { rateLimit } from './events/rateLimit'

const socket = (fastify: FastifyInstance) => {
    fastify.ready((err) => {
        fastify.io.on('connection', async (socket) => {
            try {
                const { launchParams, userId, version } = socket.handshake.auth

                console.log(userId, 'connected')

                const result = await socketAuth(launchParams, userId, fastify);

                if (result !== true) {
                    socket.disconnect();
                    return;
                }

                if (!launchParams || !userId) {
                    socket.disconnect();
                    return;
                }

                if (!rateLimit(socket, userId)) {
                    console.warn(`Rate limit exceeded for user ${userId}`);
                    return;
                }

                const sockets = await fastify.io.fetchSockets()
                const users = computeSocketsByUserId(launchParams['id'], sockets)
                if (users.length > 1) {
                    users[0].disconnect()
                }

                connectSocketEvent(socket, fastify, {
                    launchParams,
                    userId,
                    version
                }).then()

                disconnectSocketEvent(socket, fastify, {
                    launchParams,
                    userId,
                    version
                }).then()

                clicksEvent(socket, { launchParams, userId, version }).then()
                autoclickEvent(socket, { launchParams, userId, version }).then()
            } catch (error) {
                console.error('disconnect', error)
                socket.disconnect()
            }
        })
    })
}

declare module 'fastify' {
    interface FastifyInstance {
        io: SocketServer
    }
}

export default socket
