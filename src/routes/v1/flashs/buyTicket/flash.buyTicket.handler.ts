import axios from 'axios'
import { FastifyReply } from 'fastify'
import { users } from '@prisma/client'

import FlashHelper from '../../../../helpers/FlashHelper.js'
import TicketHelper from '../../../../helpers/TicketHelper.js'
import TrxHelper from '../../../../helpers/TrxHistoryHelper.js'
import UserHelper from '../../../../helpers/UserHelper.js'
import TasksHelper from '../../../../helpers/TasksHelper.js'
import TaskHistoryHelper from '../../../../helpers/TaskHistoryHelper.js'
import { getLaunchParams } from '../../../../utils/authorize.js'
import { responseObject } from '../../../../utils/responseUtils.js'
import { WydonRequest } from '../../headers.schema.js'

import { FlashBuyTicketBodyType } from './flash.buyTicket.schema.js'
import { getTransactionAmount } from './getTransactionAmount.js'
import { verifySignature } from '../../../../utils/utils.js'

type TaskTitle = 'Play 3 Flashes' | 'Play 3 Super Flashes' | 'Purchase 20 tickets' | 'Purchase 200 tickets';

interface TaskCriteria {
    count: number;
    required: number;
}

const ADMIN_API_URL = process.env.ADMIN_API_URL
const TICKET_REWARD_WPTS = process.env.TICKET_REWARD_WPTS || 0

const userLocks = new Map()

const getTotalAmount = (
    estprice: number,
    count: number,
    activeFreeticket: number,
    activeDiscount: boolean,
    discount: number
) => {
    let _amount = 0
    let _count = count

    if (activeFreeticket) {
        _count -= activeFreeticket
    }
    if (activeDiscount) {
        if (_count > 0) {
            _amount = estprice * (_count > 1 ? _count - 1 : 0)
            _amount += (estprice * (100 - discount)) / 100
        }
    } else {
        _amount = estprice * _count
    }
    return _amount
}

const giveReferral = async (user: users) => {
    try {

        // First of all, need to get current user's invite friend
        const firstParentId = user.invitedTgId
        if (firstParentId && Number(firstParentId)) {
            const firstUserHelper = new UserHelper(Number(firstParentId))
            const firstParentUser = await firstUserHelper.get()

            // Let's confirm if first parent is available
            if (firstParentUser) {
                if (firstParentUser.type !== 'RA' && firstParentUser.type !== 'RP') {
                    await firstUserHelper.addGold(150_000)
                    await firstUserHelper.maybeUpLevel()
                }

                // then, let's find second parent of current user
                const secondParentId = firstParentUser.invitedTgId
                if (secondParentId && Number(secondParentId)) {
                    const secondUserHelper = new UserHelper(Number(secondParentId))
                    const secondParentUser = await secondUserHelper.get()

                    // if second parent is available
                    if (secondParentUser) {
                        if (secondParentUser.type !== 'RA' && secondParentUser.type !== 'RP') {
                            await secondUserHelper.addGold(60_000)
                            await secondUserHelper.maybeUpLevel()
                        }

                        const thirdParentId = secondParentUser.invitedTgId
                        if (thirdParentId && Number(thirdParentId)) {
                            const thirdUserHelper = new UserHelper(Number(thirdParentId))
                            const thirdParentUser = await thirdUserHelper.get()

                            if (thirdParentUser) {
                                if (thirdParentUser.type !== 'RA' && thirdParentUser.type !== 'RP') {
                                    await thirdUserHelper.addGold(30_000)
                                    await thirdUserHelper.maybeUpLevel()
                                }
                            }
                        }
                    }
                }
            }
        }
    } catch (error) {
        console.log(error)
    }
}

const checkTask = async (user_id: number) => {
    const flashHelper = new FlashHelper();
    const taskHelper = new TasksHelper();

    const tasks = await taskHelper.getTasks('FLASHES', user_id);
    const counts = await flashHelper.checkUserFlashParticipation(user_id);

    // Define task criteria in a more structured way
    const taskCriteria: Record<TaskTitle, TaskCriteria> = {
        'Play 3 Flashes': { count: counts.flashCount, required: 3 },
        'Play 3 Super Flashes': { count: counts.superFlashCount, required: 3 },
        'Purchase 20 tickets': { count: counts.ticketCount, required: 20 },
        'Purchase 200 tickets': { count: counts.ticketCount, required: 200 }
    };

    for (const task of tasks) {
        if (!task.completion_status && task.title) {
            const criteria = taskCriteria[task.title as TaskTitle];

            if (criteria && criteria.count >= criteria.required) {
                const checkMessage = await taskHelper.checkTaskCompletion(task.id, user_id);
                // if (checkMessage.status) {
                //     await handleReward(checkMessage.task, userHelper);
                // }
            }
        }
    }

    return true;
};

export async function buyTicket(request: WydonRequest<FlashBuyTicketBodyType>, reply: FastifyReply) {
    const launchParam = getLaunchParams(request.headers['launch-params'])
    const X_Time = request.headers['x-timestamp'];

    const userTgid = launchParam.id
    const { id, count, tx, activeFreeticket, activeDiscount, type, payAmount, signatureBase64, pubKey } = request.body;
    await checkTask(userTgid);
    const isValid = verifySignature(signatureBase64, pubKey, JSON.stringify(
        {
            id,
            count,
            activeFreeticket,
            activeDiscount,
            type,
            tx,
            payAmount
        }));
    const timeValid = Number(X_Time) + 10000 > new Date().valueOf();

    if (!isValid || !timeValid) {
        reply.send(
            responseObject({
                status: false,
                err: 'Invalid Signature!'
            })
        )
    } else {
        if (userLocks.has(userTgid)) {
            return reply.code(429).send(responseObject('Too many requests, please try again later.', false))
        }
        userLocks.set(userTgid, true)


        try {
            let hash = tx;
            const flashHelper = new FlashHelper()
            const trxHelper = new TrxHelper()
            const userHelper = new UserHelper(userTgid)

            const user = await userHelper.get()
            if (!user.wallet) {
                reply.send(
                    responseObject({
                        status: false,
                        err: 'You didnt do wallet connect'
                    })
                )
                return
            }

            const flash = await flashHelper.getFlash(id)
            if (!flash || flash.openstatus !== 'open') {
                reply.send(
                    responseObject({
                        status: false,
                        err: 'Wrong flash id'
                    })
                )
                return
            }

            const totalAmount = getTotalAmount(
                Number(flash.estprice),
                count,
                activeFreeticket,
                activeDiscount,
                user.discount
            )

            if (tx !== 'freeticket transaction') {
                if (type === 'wpts') {
                    const wptsAmount = (totalAmount / Number(flash.estprice)) * 30000
                    if (user.wpts >= wptsAmount) {
                        await userHelper.reduceWPTS(wptsAmount)
                    } else {
                        reply.send(
                            responseObject({
                                status: false,
                                err: 'You dont have enough wpts'
                            })
                        )
                        return
                    }
                } else {
                    const chainResult = await getTransactionAmount(user.wallet, tx, type)

                    if (!chainResult.status || chainResult?.amount < payAmount - payAmount * 0.05) {
                        reply.send(responseObject({ status: false, err: 'Invalied Transaction Hash!' }))
                        return
                    }

                    const trxCheck1 = await trxHelper.checkValidTx(chainResult.hash)
                    console.log(trxCheck1, tx, chainResult.hash)

                    if (trxCheck1) {
                        reply.send(responseObject({ status: false, err: 'Invalied Transaction Hash!' }))
                        return
                    }

                    hash = chainResult.hash;
                }
            }

            if (activeFreeticket) {
                if (user.freeticket >= activeFreeticket) {
                    await userHelper.setFreeticket(user.freeticket - activeFreeticket)
                } else {
                    reply.send(
                        responseObject({
                            status: false,
                            err: 'You dont have enough free ticket'
                        })
                    )
                    return
                }
            }
            if (activeDiscount) {
                await userHelper.setDiscount(0)
            }

            const { sold, available, unsoldTickets } = await TicketHelper.getUnSoldCountOfBuy(flash.flash_id, userTgid, count)
            const buyLimit = Number(flash.buylimit)
            const maxValue = buyLimit - sold > 0 ? (available > buyLimit - sold ? buyLimit - sold : available) : 0

            console.log(count, maxValue, 'count, maxValue')

            if (count > maxValue) {
                reply.send(
                    responseObject({
                        status: false,
                        err: 'Limit exceeded'
                    })
                )
                return
            }

            const timestamp = new Date().valueOf()
            const total = unsoldTickets.length;
            const freeStart = Math.max(0, total - activeFreeticket);
            for (const item in unsoldTickets) {
                await TicketHelper.sellTicket(flash.flash_id, unsoldTickets[item].ticket_id, userTgid)
                // if (item < activeFreeticket) {
                await trxHelper.saveTicketHistory(
                    flash.flash_id,
                    unsoldTickets[item].ticket_id,
                    userTgid,
                    freeStart > Number(item) ? hash : 'freeticket transaction',
                    type,
                    freeStart > Number(item) ? Number(payAmount) : 0,
                    timestamp
                )
            }
            await giveReferral(user)
            await checkTask(userTgid);
            await userHelper.addTicketCount(count)
            await userHelper.addWPTS(Number(TICKET_REWARD_WPTS) * count)
            console.log("Added Ticket:", Number(TICKET_REWARD_WPTS) * count);

            const soldTickets = {
                username: user.username,
                tgId: user.tgId,
                ticketCount: unsoldTickets.length,
                currency: type,
                flashId: flash.flash_id,
                wallet: user.wallet,
                tx: tx,
                paidAmount: payAmount
            }
            await axios.post(ADMIN_API_URL + '/buy_tickets_event', { soldTickets })
            reply.send(
                responseObject({
                    status: true,
                    data: {
                        amount: totalAmount,
                        tx: tx,
                        type: type,
                        time: timestamp,
                        count: count
                    }
                })
            )
        } catch (error) {
            console.log(error)
            reply.send(
                responseObject({
                    status: false,
                    err: 'Network Error'
                })
            )
        } finally {
            userLocks.delete(userTgid)
        }
    }
}
