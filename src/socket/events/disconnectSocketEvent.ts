import { FastifyInstance } from 'fastify'
import { Socket } from 'socket.io'

const disconnectSocketEvent = async (
    socket: Socket,
    _fastify: FastifyInstance,
    {}: { launchParams: string; userId: string; version: string }
) => {
    socket.on('disconnect', () => {
        //console.log('disconnect', userId)
    })
}

export default disconnectSocketEvent
