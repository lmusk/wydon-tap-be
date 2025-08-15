// import fs from "fs";
// import {
//   authorize,
//   getLaunchParams,
//   getLaunchParamsByRequest,
// } from "../../utils/authorize.js";
// import SystemHelper from "../../helpers/SystemHelper.js";
// import { responseObject } from "../../utils/responseUtils.js";
import { FastifyInstance } from 'fastify'

import adminRouter from './admin/admin.router.js'
import boostsRouter from './boosts/boosts.router.js'
import exchangeRouter from './exchange/exchange.router.js'
import flashRouter from './flashs/flash.router.js'
import friendsRouter from './friends/friends.router.js'
import healthRouter from './health/health.router.js'
import leaderboardRouter from './leaderboard/leaderboard.router.js'
import statisticsRouter from './statistics/statistics.router.js'
import tasksRouter from './tasks/tasks.router.js'
import ticketRouter from './ticket/ticket.router.js'
import userRouter from './user/user.router.js'
import dashGameRouter from './dashGame/dashGame.router.js';
import mlmRouter from './mlm/mlm.router.js'
// import gameRouter from './dashGame/dashGame.router.js'

export async function initRoutes(fastify: FastifyInstance) {
    fastify.register(
        async (v1Routes) => {
            v1Routes.register(healthRouter)
            v1Routes.register(userRouter)
            v1Routes.register(flashRouter)
            v1Routes.register(ticketRouter)
            v1Routes.register(exchangeRouter)
            v1Routes.register(boostsRouter)
            v1Routes.register(tasksRouter)
            v1Routes.register(statisticsRouter)
            v1Routes.register(friendsRouter)
            v1Routes.register(leaderboardRouter)
            v1Routes.register(adminRouter)
            v1Routes.register(dashGameRouter)
            v1Routes.register(mlmRouter)
        },
        { prefix: '/v1' }
    )
}
