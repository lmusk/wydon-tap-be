import { RemoteSocket, Server } from 'socket.io'

// server - client
export const UPDATE_SCORE = 'UPDATE_SCORE'
export const UPDATE_LEVEL = 'UPDATE_LEVEL'
export const CREATE_FLASH = 'CREATE_FLASH'
export const END_FLASH = 'END_FLASH'
export const WINNER_FLASH = 'WINNER_FLASH'
export const CREATE_TASK = 'CREATE_TASK'

// client - server
export const CLICKS = 'CLICKS'
export const AUTOCLICK = 'AUTOCLICK'

interface ServerToClientEvents {
    [UPDATE_SCORE]: (score: number) => void
    [UPDATE_LEVEL]: (level: number) => void
    [CREATE_FLASH]: () => void
    [END_FLASH]: (id: string) => void
    [WINNER_FLASH]: () => void
    [CREATE_TASK]: () => void
}

interface ClientToServerEvents {
    connection: () => void
    disconnect: () => void
    [AUTOCLICK]: (data: { count: number; autoclick: boolean }) => void
    [CLICKS]: (data: { count: number; autoclick: boolean }) => void
}

interface InterServerEvents { }

interface SocketData { }

export type SocketServer = Server<ClientToServerEvents, ServerToClientEvents>
export type SocketServerRemote = RemoteSocket<ServerToClientEvents, any>
