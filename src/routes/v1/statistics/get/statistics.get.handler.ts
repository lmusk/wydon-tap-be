import { FastifyReply } from 'fastify'

import { FastifyContextType } from '../../../../fastify.js'
import SystemHelper from '../../../../helpers/SystemHelper.js'
import { responseObject } from '../../../../utils/responseUtils.js'
import { formatNumberWithSpaces } from '../../../../utils/utils.js'

import { StatisticsGetBodyType } from './statistics.get.schema.js'

export async function statisticsGetHandler(
    _request: StatisticsGetBodyType,
    reply: FastifyReply,
    { fastify }: FastifyContextType
) {
    const system = new SystemHelper()

    const [totalClicks, totalUsers, todayUsers, sockets] = await Promise.all([
        system.getTotalClicksCount(),
        system.getTotalUsersCount(),
        system.getTodayUsersCount(),
        fastify.io.fetchSockets()
    ])

    reply.send(
        responseObject([
            {
                id: 'allClicksCount',
                emoji: 'finger_1',
                localeId: 'statisticsAllClicksCountField',
                value: formatNumberWithSpaces(Number(totalClicks))
            },
            {
                id: 'allUsersCount',
                emoji: 'users',
                localeId: 'statisticsAllUsersCountField',
                value: formatNumberWithSpaces(totalUsers)
            },
            {
                id: 'todayUsersCount',
                emoji: 'calendar',
                localeId: 'statisticsTodayUsersCountField',
                value: formatNumberWithSpaces(todayUsers)
            },
            {
                id: 'usersOnlineCount',
                emoji: 'joystick',
                localeId: 'statisticsUsersOnlineCountField',
                value: formatNumberWithSpaces(sockets.length)
            }
        ])
    )
}
