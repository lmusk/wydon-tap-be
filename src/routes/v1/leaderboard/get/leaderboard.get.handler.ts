import { FastifyReply } from 'fastify'
import cron from 'node-cron'

import SystemHelper from '../../../../helpers/SystemHelper.js'
import TrxHistoryHelper from '../../../../helpers/TrxHistoryHelper.js'
import UserHelper from '../../../../helpers/UserHelper.js'
import { responseObject } from '../../../../utils/responseUtils.js'
import { WydonRequest } from '../../headers.schema'

import { LeaderboardGetBodyType } from './leaderboard.get.schema'

type LeaderboardEntry = {
    username: string
    count: number
}

let topUserByBuyTicket: LeaderboardEntry[] = []
let topUsersByInvitedFriends: LeaderboardEntry[] = []

const system = new SystemHelper()
const trxHistory = new TrxHistoryHelper()

const mapToLeaderboardEntry = (rawData: any[]): LeaderboardEntry[] => {
    return rawData.map((item) => ({
        username: item.username || `User-${item.id}`,
        count: item.count || item.ticket_count || 0
    }))
}

const updateMonthlyTopUsersByBuyTicket = async (): Promise<void> => {
    try {
        const rawTopUserByBuyTicket = await trxHistory.getTopUserByBuyTicket(20)
        const rdata = []
        for (const item of rawTopUserByBuyTicket) {
            const userHelper = new UserHelper(Number(item.sold_to))
            const user = await userHelper.get()
            if (user.type !== 'RA' && user.type !== 'RP') {
                rdata.push({
                    username: user.username,
                    count: item._count.ticket_id
                })
            }
        }
        topUserByBuyTicket = mapToLeaderboardEntry(rdata)
        // console.log('topUserByBuyTicket cache updated:', topUserByBuyTicket)
    } catch (error) {
        console.error('Error updating topUserByBuyTicket cache:', error)
    }
}

const updateTopUsersByInvitedFriends = async (): Promise<void> => {
    try {
        const rawTopUsersByInvitedFriends = await system.getTopUsersByInvitedFriends(20)
        topUsersByInvitedFriends = mapToLeaderboardEntry(rawTopUsersByInvitedFriends)
        // console.log('topUsersByInvitedFriends cache updated:', topUsersByInvitedFriends)
    } catch (error) {
        console.error('Error updating topUsersByInvitedFriends cache:', error)
    }
}


export async function leaderboardSetup() {
    cron.schedule('*/5 * * * *', async () => {
        await updateMonthlyTopUsersByBuyTicket()
    })
    
    cron.schedule('*/5 * * * *', async () => {
        await updateTopUsersByInvitedFriends()
    })

    updateMonthlyTopUsersByBuyTicket();
    updateTopUsersByInvitedFriends();    
}

export async function leaderboardGetHandler(
    request: WydonRequest<LeaderboardGetBodyType>,
    reply: FastifyReply
): Promise<void> {
    while (topUsersByInvitedFriends.length < 3) {
        topUsersByInvitedFriends.push({ username: 'User', count: 0 })
    }

    while (topUserByBuyTicket.length < 3) {
        topUserByBuyTicket.push({ username: 'User', count: 0 })
    }

    reply.send(
        responseObject({
            topUserByBuyTicket,
            topUsersByInvitedFriends
        })
    )
}
