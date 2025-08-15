import DatabaseHelper from './DatabaseHelper'

class TrxHelper extends DatabaseHelper {
    async saveTicketHistory(
        flash_id: string,
        ticket_id: string,
        sold_to: number,
        hash = '',
        type: string,
        amount: number,
        timestamp = new Date().valueOf()
    ) {
        const result = await this.prismaClient.fl_ticket_histories.create({
            data: {
                flash_id,
                ticket_id,
                sold_to,
                hash,
                amount,
                type,
                timestamp
            }
        })
        return result
    }
    async getTicketHistory(tgId: number) {
        const result = await this.prismaClient.fl_ticket_histories.findMany({
            where: {
                sold_to: tgId
            },
            orderBy: {
                timestamp: 'desc'
            },
        })
        return result
    }
    async setTicketStatus(flash_id: string, win_tickets: string[]) {
        await this.prismaClient.fl_ticket_histories.updateMany({
            data: {
                status: 'win'
            },
            where: {
                flash_id: flash_id,
                ticket_id: {
                    in: win_tickets
                }
            }
        })
        await this.prismaClient.fl_ticket_histories.updateMany({
            data: {
                status: 'lost'
            },
            where: {
                flash_id: flash_id,
                ticket_id: {
                    notIn: win_tickets
                }
            }
        })
        return true
    }
    async getTopUserByBuyTicket(limit: number) {
        const now = new Date()
        const startDate = new Date(now.getFullYear(), now.getMonth(), 1).valueOf()
        const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 1).valueOf()

        try {
            const results = await this.prismaClient.fl_ticket_histories.groupBy({
                by: ['sold_to'],
                _count: {
                    ticket_id: true
                },
                where: {
                    timestamp: {
                        gte: startDate, // Start of the timeframe
                        lt: endDate // End of the timeframe
                    }
                },
                orderBy: {
                    _count: {
                        ticket_id: 'desc'
                    }
                },
                take: limit
            })

            return results
        } catch (error) {
            console.log(error)
            return []
        }
    }

    async checkValidTx(tx: string) {
        const result = await this.prismaClient.fl_ticket_histories.findFirst({
            where: {
                hash: tx,
            }
        })

        return Boolean(result)
    }
}

export default TrxHelper
