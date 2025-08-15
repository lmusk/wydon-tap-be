import { SocketServerRemote } from '../socket/events'

export const computeSocketsByUserId = (userId: string, sockets: SocketServerRemote[]): SocketServerRemote[] => {
    return sockets.filter((socket, index) => {
        return Number(socket.handshake.auth.userId) === Number(userId)
    })
}

export const computeSocketByUserId = (userId: string, sockets: SocketServerRemote[]): SocketServerRemote | null => {
    const result = computeSocketsByUserId(userId, sockets)
    return result[0] ?? null
}
