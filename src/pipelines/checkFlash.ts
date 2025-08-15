import axios from 'axios'
import { FastifyInstance } from 'fastify'
import cron from 'node-cron'
import { users } from '@prisma/client'

import FlashHelper from '../helpers/FlashHelper.js'
import TicketHelper from '../helpers/TicketHelper.js'
import TrxHistoryHelper from '../helpers/TrxHistoryHelper.js'
import UserHelper from '../helpers/UserHelper.js'
import { END_FLASH, WINNER_FLASH } from '../socket/events.js'
import { sockets } from '../socket/events/connectSocketEvent.js'
import { formatTimestamp, getRemainingTime } from '../utils/utils.js'
import { openTicketEvent } from '../routes/v1/flashs/createTicket/flash.ticketEvent.handler.js'

const ADMIN_API_URL = process.env.ADMIN_API_URL

const giveReferral = async (user: users) => {
    try {
        // First of all, need to get current user's invite friend
        const firstParentId = user.invitedTgId
        if (firstParentId) {
            const firstUserHelper = new UserHelper(Number(firstParentId))
            const firstParentUser = await firstUserHelper.get()

            // Let's confirm if first parent is available
            if (firstParentUser) {
                await firstUserHelper.addGold(60_000)
            }
        }
    } catch (error) {
        console.log(error, 'giveReferral')
    }
}

const check = async (fastify: FastifyInstance) => {
    const flashHelper = new FlashHelper()
    const trxHistoryHelper = new TrxHistoryHelper();
    const executeQuery = async () => {
        try {
            const currentTime = Math.floor(Date.now() / 1000)
            const pendingLottery = await flashHelper.getPendingFlashByOrder()

            if (pendingLottery && pendingLottery.startdate && pendingLottery.enddate) {
                if (pendingLottery.startdate < currentTime) {
                    console.log('lets start new flash')
                    await flashHelper.setPendingFlashToOpen(pendingLottery.id)

                    let message = `<b>Wydonians a new Flash is in place NOW! 🎉</b>\n\n` +
                        `<b>FLASH DETAILS:</b>\n` +
                        `⚡<b><code>${pendingLottery.flash_id}</code></b>\n\n` +
                        `<b>⏳DURATION:</b> <b><code>${getRemainingTime(pendingLottery.startdate, pendingLottery.enddate)}</code></b>\n` +
                        `<b>🕒END TIME:</b> <b><code>${formatTimestamp(pendingLottery.enddate * 1000)}</code></b>\n\n` +
                        `<b>🎟️ TICKET AVAILABLE:</b> <b><code>${pendingLottery.ticknum} tickets</code></b>\n`;

                    if (Number(pendingLottery.buylimit) < Number(pendingLottery.ticknum)) {
                        message += `<b>🔢 BUY LIMIT:</b> <b><code>${pendingLottery.buylimit} tickets</code></b>\n`;
                    }

                    message += `<b>💲TICKET PRICE:</b> <b><code>${pendingLottery.estprice} $</code></b>\n\n` +
                        `<b>💳 PAYMENT METHOD:</b> TON/USDT/FREE TICKET\n\n` +
                        `<b>💰PRIZES💰</b>\n` +
                        `🥇<b><code>${pendingLottery.winner_prize?.split(',')[0]} USDT</code></b>\n` +
                        `🥈<b><code>${pendingLottery.winner_prize?.split(',')[1]} USDT</code></b>\n` +
                        `🥉<b><code>${pendingLottery.winner_prize?.split(',')[2]} USDT</code></b>\n\n` +
                        `<b>Don't miss this opportunity, give yourself a chance!</b>`;
                    await axios.post(`${process.env.USER_BOT_URL}/send-notification`, { message, photoUrl: "https://wydon-dev.fra1.cdn.digitaloceanspaces.com/wydon-dev/gif/flashtime.mp4", inlineButton: true })
                    openTicketEvent()
                }
            }
            const openedLottery = await flashHelper.getOpenFlashByOrder()

            if (openedLottery && openedLottery.enddate) {
                const soldOut = await TicketHelper.getUnSoldCountInProgress(openedLottery.flash_id)
                if (openedLottery.enddate < currentTime || soldOut === 0) {
                    console.log('flash end', openedLottery.flash_id)

                    fastify.io.emit(END_FLASH, openedLottery.flash_id);
                    const victories = await TicketHelper.getWinningTickets(
                        openedLottery.flash_id,
                        openedLottery.winner_num || 3,
                        openedLottery.draw_param === 1 || openedLottery.draw_param === 0 ? openedLottery.draw_param : 1
                    )

                    const winTickets = []
                    const winnerInfos: {
                        win_ticket: string
                        winners: {
                            tgId: number
                            userName: string | null
                            walletAddress: string | null
                            winnerPrice: string | undefined
                            soldTo: string | undefined
                        }[]
                    } = {
                        win_ticket: openedLottery.flash_id,
                        winners: []
                    }
                    let winTicketString = ''
                    let winMessageString = `<b>The Flash <b><code>${openedLottery.flash_id}</code></b> has ended!!</b>\n\n<b>Wydonians winners: </b>🏆 🎉`

                    const winnerPrices = openedLottery.winner_prize?.split(',')
                    for (let i = 0; i < victories.length; i++) {
                        const item = victories[i]
                        if (i === 0) winMessageString += '\n🥇'
                        else if (i === 1) winMessageString += '\n🥈'
                        else if (i === 2) winMessageString += '\n🥉'
                        else winMessageString += '\n'
                        if (item.sold_to) {
                            const userHelper = new UserHelper(item.sold_to)
                            const user = await userHelper.getSelf()

                            if (user) {
                                if (i === 0) {
                                    await giveReferral(user)
                                }

                                winnerInfos.winners.push({
                                    tgId: Number(user.tgId),
                                    userName: user.username,
                                    walletAddress: user.wallet,
                                    winnerPrice: winnerPrices ? winnerPrices[i] : '0',
                                    soldTo: item.sold_to
                                })
                            }
                            winMessageString += `<b><code>${user?.username}</code></b> 🎫 <b><code>${winnerPrices ? winnerPrices[i] : '0'} USDT</code></b> with a <b><code>multiplier x${winnerPrices ? Number(winnerPrices[i]) / Number(openedLottery.estprice) : '0'}!</code></b>👏`

                            if (sockets[item.sold_to]) {
                                sockets[item.sold_to].emit(WINNER_FLASH)
                            }
                        } else {
                            winMessageString += `-Unsold ticket`
                        }
                        winTickets.push(item.ticket_id)
                        winTicketString += `${item.ticket_id}`
                        if (i !== victories.length - 1) {
                            winTicketString += `,`
                        }
                    }

                    await flashHelper.endFlash(openedLottery.id, winTicketString)
                    await trxHistoryHelper.setTicketStatus(openedLottery.flash_id, winTickets)

                    // Let's send specific message to user. This is for lost ticket owners.
                    winMessageString +=
                        '\n\nThe difference between those who win and those who watch? Just one ticket. Because it’s not a matter of if you’ll win, but when🎫⏳\n\nThe next Flash could have <b>your name</b> on it. ⚡💰'

                    await axios.post(`${process.env.USER_BOT_URL}/send-notification`, { message: winMessageString, photoUrl: 'https://wydon-dev.fra1.cdn.digitaloceanspaces.com/wydon-dev/gif/endflash.mp4', inlineButton: false })
                    await axios.post(ADMIN_API_URL + '/end_ticket', winnerInfos)
                }
            }

            const flashes = await flashHelper.getFlashes();
            for (const flash of flashes.openFlashes) {
                await TicketHelper.updateReservedTicketStatus(flash.flash_id);
            }

        } catch (error) {
            console.log(error)
        }
    }

    cron.schedule('*/20 * * * * *', async () => {
        executeQuery()
    })
}

export default {
    check
}
