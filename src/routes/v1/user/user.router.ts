import { FastifyInstance } from 'fastify'

import * as handlers from './user.handlers'
import * as schemas from './user.schemas'

async function userRouter(fastify: FastifyInstance) {
    fastify.post(
        '/user/withdrawal',
        {
            schema: schemas.userWithdrawalRequestSchema
        },
        handlers.userWithdrawal
    )
    fastify.post(
        '/user/getInfo',
        {
            schema: schemas.userGetInfoRequestSchema
        },
        handlers.userGetInfo
    )
    fastify.post(
        '/user/updateWallet',
        {
            schema: schemas.userUpdateWalletRequestSchema
        },
        handlers.updateWallet
    )
}

export default userRouter
