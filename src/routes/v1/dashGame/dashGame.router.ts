import { FastifyInstance } from 'fastify'

import * as schema from './dashGame.schema'
import * as handler from './dashGame.handler';

async function gameRouter(fastify: FastifyInstance) {
    fastify.post(
        '/dashGame/getInfo',
        {
            schema: schema.gameGetInfoBodySchema
        },
        handler.getInfo
    )
    fastify.post(
        '/dashGame/updateInfo',
        {
            schema: schema.gameUpdateInfoBodySchema
        },
        handler.updateInfo
    )
    fastify.post(
        '/dashGame/getReward',
        {
            schema: schema.gameGetRewardBodySchema
        },
        handler.getReward
    )
}

export default gameRouter;