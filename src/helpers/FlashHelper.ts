import DatabaseHelper from './DatabaseHelper'

class FlashsHelper extends DatabaseHelper {
    async getFlashes() {
        const openFlashes = await this.prismaClient.flashes.findMany({
            where: {
                openstatus: 'open'
            },
            orderBy: {
                id: 'desc'
            }
        })

        const endFlashes = await this.prismaClient.flashes.findMany({
            where: {
                OR: [{ openstatus: 'end' }, { openstatus: 'close' }]
            },
            orderBy: {
                id: 'desc'
            },
            take: 10
        })
        return { openFlashes, endFlashes }
    }

    async getEndedFlashes(endDate: number, flashId: string) {
        const endFlashes = await this.prismaClient.flashes.findMany({
            where: {
                AND: [
                    {
                        enddate: {
                            gt: endDate
                        }
                    },
                    {
                        OR: [{ openstatus: 'end' }, { openstatus: 'close' }]
                    },
                    {
                        flash_id: {
                            not: flashId
                        }
                    }
                ]
            },
            orderBy: {
                id: 'desc'
            },
            take: 10
        })

        return { endFlashes };
    }
    async getFlash(flash_id: string) {
        const result = await this.prismaClient.flashes.findFirst({
            where: {
                flash_id
            }
        })
        return result
    }

    async checkUserFlashParticipation(user_id: number) {
        const flashIds = await this.prismaClient.fl_ticket_histories.findMany({
            where: {
                sold_to: user_id,
                timestamp: {
                    gt: 1742648400000
                }
            },
            select: {
                flash_id: true,
            },
            distinct: ['flash_id'],
        });

        const flashIdList = flashIds.map(flash => flash.flash_id);

        const flashCount = await this.prismaClient.flashes.count({
            where: {
                flash_id: {
                    in: flashIdList
                },
                type: 'Flash'
            }
        })

        const superFlashCount = await this.prismaClient.flashes.count({
            where: {
                flash_id: {
                    in: flashIdList,
                },
                type: 'SuperFlash',
            },
        });

        const ticketCount = await this.prismaClient.fl_ticket_histories.count({
            where: {
                sold_to: user_id
            }
        })

        return { flashCount: flashCount, superFlashCount: superFlashCount, ticketCount }
    }

    async getFlashByIds(ids: string[]) {
        const result = await this.prismaClient.flashes.findMany({
            where: {
                flash_id: {
                    in: ids
                }
            },
            orderBy: {
                id: 'desc'
            }
        })
        return result
    }
    async getOpenFlashByOrder() {
        const result = await this.prismaClient.flashes.findFirst({
            where: {
                openstatus: 'open'
            },
            orderBy: {
                enddate: 'asc'
            }
        })
        return result
    }

    async getPendingFlashByOrder() {
        const result = await this.prismaClient.flashes.findFirst({
            where: {
                openstatus: 'pending'
            },
            orderBy: {
                enddate: 'asc'
            }
        })

        return result
    }

    async setPendingFlashToOpen(id: number) {
        const result = await this.prismaClient.flashes.update({
            data: {
                openstatus: 'open'
            },
            where: {
                id
            }
        })

        return result
    }

    async endFlash(id: number, win_tickets: string) {
        const result = await this.prismaClient.flashes.update({
            data: {
                openstatus: 'end',
                winner_tickets: win_tickets
            },
            where: {
                id
            }
        })
        return result
    }
}

export default FlashsHelper
