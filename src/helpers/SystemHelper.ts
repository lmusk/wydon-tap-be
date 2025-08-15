import { getStartOfDay } from '../utils/utils'

import DatabaseHelper from './DatabaseHelper'

class SystemHelper extends DatabaseHelper {
    async getData() {
        return await this.prismaClient.system.findUnique({
            where: {
                id: 1
            }
        })
    }

    async getAdmins() {
        const data = await this.getData()
        if (!data) return []

        return JSON.parse(data.admins)
    }

    async setAdmins(ids: string[]) {
        return this.prismaClient.system.update({
            where: {
                id: 1
            },
            data: {
                admins: JSON.stringify(ids)
            }
        })
    }

    async isAdmin(tgId: string) {
        const admins = await this.getAdmins()
        return admins.includes(tgId)
    }

    async getTotalClicksCount() {
        const data = await this.getData()
        return data?.totalClicks ?? BigInt(0)
    }

    // todo: very slow
    async addTotalClicksCount(count: number) {
        return this.prismaClient.system.update({
            where: {
                id: 1
            },
            data: {
                totalClicks: { increment: count }
            }
        })
    }

    async getTotalUsersCount() {
        const count = await this.prismaClient.users.count()
        return count
    }

    async getTodayUsersCount() {
        // TODO(pg-migration)

        const count = await this.prismaClient.users.count({
            where: {
                registerTime: {
                    gte: getStartOfDay()
                }
            }
        })

        return count
    }

    async getTotalTgIds() {
        const tgIds: number[] = []
        const pageSize = 1000;
        let page = 0;

        let hasMore = true;
        while (hasMore) {
            const users = await this.prismaClient.users.findMany({
                select: {
                    tgId: true
                },
                skip: page * pageSize,
                take: pageSize
            })
            if (users.length > 0) {
                for (const user of users) {
                    if (user.tgId)
                        tgIds.push(Number(user.tgId));
                }
                page++;
            } else {
                hasMore = false;
            }
        }

        return tgIds
    }

    async getTopUsersByInvitedFriends(limit: number) {

        const now = new Date()
        const startDate = new Date(now.getFullYear(), now.getMonth(), 1).valueOf()
        const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 1).valueOf()

        const result = await this.prismaClient.$queryRaw<{ username: string; tgId: number; count: number }[]>`
        SELECT
            u."username",
            u."tgId",
            COUNT(invited."tgId") AS count
        FROM 
            users u
        LEFT JOIN 
            users invited ON invited."invitedTgId" = u."tgId" and invited."ticketcount" > 0
        WHERE
            u."type" != 'RA' AND u."type" != 'RP' AND invited."registerTime" >= ${startDate / 1000} AND invited."registerTime" < ${endDate / 1000}
        GROUP BY
            u."username",
            u."tgId"
        ORDER BY 
            count DESC
        LIMIT ${Number(limit)};`

        return result
    }

    async setTonPrice(price: number) {
        await this.redisClient.set(`tonPrice`, price);
    }

    async getTonPrice() {
        const tonPrice = await this.redisClient.get('tonPrice');
        return tonPrice;
    }
}

export default SystemHelper