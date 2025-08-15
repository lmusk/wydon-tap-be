import { users } from '@prisma/client'

import { config } from '../config'
import { computeScore } from '../utils/levelUtils'
import { getCleanJsonObject, getUnixTime } from '../utils/utils'

import DatabaseHelper from './DatabaseHelper'

const DEFAULT_DAILY_ENERGY = 10000

class UserHelper extends DatabaseHelper {
    userTgId: number

    constructor(userTgId: number, saveOnSet = true) {
        super()
        this.userTgId = userTgId
    }

    async register(invitedTgId: number | null, language: string, username = 'User') {
        const user = {
            tgId: this.userTgId,
            invitedTgId: invitedTgId ? Number(invitedTgId) : null,
            completedTasks: getCleanJsonObject(),
            boosts: getCleanJsonObject(),
            registerTime: getUnixTime(),
            lastActivityTime: getUnixTime(),
            language,
            lastRestoreEnergyTime: getUnixTime(),
            energyLeft: DEFAULT_DAILY_ENERGY,
            dailyEnergy: DEFAULT_DAILY_ENERGY,
            level: 1,
            discount: 0,
            freeticket: 0,
            username
        }
        return this.prismaClient.users.create({
            data: user
        })
    }

    async customregister(username = 'User') {
        const user = {
            tgId: this.userTgId,
            invitedTgId: null,
            completedTasks: getCleanJsonObject(),
            boosts: getCleanJsonObject(),
            registerTime: getUnixTime(),
            lastActivityTime: getUnixTime(),
            language: 'en',
            lastRestoreEnergyTime: getUnixTime(),
            energyLeft: DEFAULT_DAILY_ENERGY,
            dailyEnergy: DEFAULT_DAILY_ENERGY,
            level: 1,
            discount: 5,
            freeticket: 0,
            username
        }
        return this.prismaClient.users.create({
            data: user
        })
    }

    async isRegistered() {
        const cachedUser = await this.redisClient.get(`user:${this.userTgId}`)
        if (cachedUser) {
            return true
        } else {
            return Boolean(await this.getSelf())
        }
    }

    async getSelf() {
        return this.prismaClient.users.findUnique({
            where: {
                tgId: this.userTgId
            }
        })
    }

    async get(): Promise<users> {
        const cachedUser = await this.redisClient.get(`user:${this.userTgId}`)
        if (cachedUser) {
            return JSON.parse(cachedUser) as users
        }

        const data = await this.prismaClient.users.findUnique({
            where: {
                tgId: this.userTgId
            }
        })

        if (!data) {
            throw new Error(`User ${this.userTgId} not found`)
        }
        await this.cacheUserData(data)
        return data
    }

    async addTicketCount(count: number) {
        try {
            const { ticketcount } = await this.get()
            const currentCount = Number(ticketcount) || 0
            const newCount = Number(count) || 0
            await this.set({ ticketcount: currentCount + newCount })
            return true
        } catch (error) {
            console.log(error)
        }
    }

    async cacheUserData(data: users) {
        return this.redisClient.set(
            `user:${this.userTgId}`,
            JSON.stringify(data, (key, value) => (typeof value === 'bigint' ? value.toString() : value))
        )
    }

    async set(data: Partial<users>): Promise<users> {
        const user = await this.get()
        const updatedUser = {
            ...user,
            ...data,
            updated: true,
            tgId: BigInt(this.userTgId)
        } as users
        // const jsonString = JSON.stringify(updatedUser, (key, value) =>
        //   typeof value === "bigint" ? value.toString() : value
        // );

        // console.log(user, data, jsonString)

        // await this.redisClient.set(`user:${this.userTgId}`, jsonString);
        await this.cacheUserData(updatedUser)

        return updatedUser
    }

    async addGold(amount: number): Promise<users> {
        const { gold, username } = await this.get()
        if (username !== null && config.devEnv && config.superUsers.includes(username)) {
            amount += 1000
        }

        const updatedUser = await this.set({ gold: gold + amount })
        return updatedUser
    }

    async reduceGold(amount: number): Promise<users> {
        const { gold } = await this.get()

        if (gold - amount < 0) {
            throw new Error('not enough gold')
        }

        const updatedUser = await this.set({ gold: gold - amount })
        return updatedUser
    }

    async addUSDT(count: number): Promise<users> {
        const { usdt } = await this.get()

        if (usdt + count < 0) {
            throw new Error('not enough usdt')
        }

        const updatedUser = await this.set({ usdt: usdt + count })
        return updatedUser

        // const updatedUser = await this.prismaClient.users.update({
        //     where: {
        //         tgId: this.userTgId
        //     },
        //     data: {
        //         usdt: {
        //             increment: count
        //         }
        //     }
        // });

        // await this.cacheUserData(updatedUser);

        // return updatedUser;
    }

    async reduceUSDT(count: number) {
        const { usdt } = await this.get()

        if (usdt - count < 0) {
            throw new Error('not enough usdt')
        }

        const updatedUser = await this.set({ usdt: usdt - count })
        return updatedUser

        // const updatedUser = await this.prismaClient.users.update({
        //     where: {
        //         tgId: this.userTgId
        //     },
        //     data: {
        //         usdt: {
        //             decrement: count
        //         }
        //     }
        // });

        // await this.cacheUserData(updatedUser);

        // return updatedUser;
    }

    async addWPTS(count: number): Promise<users> {
        const { wpts } = await this.get()

        if (wpts + count < 0) {
            throw new Error('not enough wpts')
        }

        const updatedUser = await this.set({ wpts: wpts + count })
        return updatedUser

        // const updatedUser = await this.prismaClient.users.update({
        //     where: {
        //         tgId: this.userTgId
        //     },
        //     data: {
        //         wpts: {
        //             increment: count
        //         }
        //     }
        // });

        // await this.cacheUserData(updatedUser);

        // return updatedUser;
    }

    async reduceWPTS(count: number) {
        const { wpts } = await this.get()

        if (wpts - count < 0) {
            throw new Error('not enough wpts')
        }

        const updatedUser = await this.set({ wpts: Math.floor(wpts - count) })
        return updatedUser

        // const updatedUser = await this.prismaClient.users.update({
        //     where: {
        //         tgId: this.userTgId
        //     },
        //     data: {
        //         wpts: {
        //             decrement: count
        //         }
        //     }
        // });

        // await this.cacheUserData(updatedUser);

        // return updatedUser;
    }

    async addFreeTicket(count: number) {
        const { freeticket, username } = await this.get();
        const newFreeTicket = Number(freeticket) + Number(count);
        console.log("username:", username, "   freeTicket:", newFreeTicket);
        const updatedUser = await this.set({ freeticket: newFreeTicket })
        return updatedUser
    }

    async addDiscount(value: number) {
        const { freeticket, discount } = await this.get();

        if (discount + value > 100) {
            await this.set({ freeticket: freeticket + 1, discount: discount + value - 100 });
        } else {
            await this.set({ discount: discount + value });
        }

        return true;
    }

    async setLevel(levelId: number): Promise<users> {
        const updatedUser = await this.set({ level: levelId })
        return updatedUser
    }

    async setDiscount(discount: number): Promise<users> {
        const updatedUser = await this.set({ discount })
        return updatedUser
    }

    async setFreeticket(freeticket: number): Promise<users> {
        const updatedUser = await this.set({ freeticket: freeticket ? freeticket : 0 })
        return updatedUser
    }

    async getAndUpdateEnergyLeft(): Promise<number> {
        const { dailyEnergy, energyLeft, lastRestoreEnergyTime, rechargingEnergyPerSecond } = await this.get()

        const currentTime = getUnixTime()

        const time = currentTime - Number(lastRestoreEnergyTime)

        if (time >= 1) {
            let newEnergy = Number(energyLeft) + Number(rechargingEnergyPerSecond * time)

            if (newEnergy > dailyEnergy) {
                newEnergy = dailyEnergy
            }

            await this.set({
                energyLeft: newEnergy,
                lastRestoreEnergyTime: BigInt(currentTime)
            })

            return newEnergy
        }

        return energyLeft
    }

    async reduceEnergy(count: number): Promise<users> {
        const { energyLeft } = await this.get()

        const newEnergyValue = energyLeft - count

        if (newEnergyValue < 0) {
            throw new Error('not enough energy')
        }

        return this.set({ energyLeft: newEnergyValue })
    }

    async getAndUpdateAutoclickEndTime(): Promise<number | null> {
        const { autoclickEndTime } = await this.get()

        if (Number(autoclickEndTime) < getUnixTime()) {
            await this.set({ autoclickEndTime: null })
            return null
        }

        return Number(autoclickEndTime)
    }

    async getScore() {
        const {
            gold,
            level,
            discount,
            freeticket,
            goldPerClick,
            dailyEnergy,
            usdt,
            rechargingEnergyPerSecond,
            wpts,
            wallet
        } = await this.get()

        const energyLeft = await this.getAndUpdateEnergyLeft()
        const autoclickEndTime = await this.getAndUpdateAutoclickEndTime()

        return {
            gold,
            level,
            discount,
            freeticket,
            energyLeft,
            goldPerClick,
            dailyEnergy,
            usdt,
            autoclickEndTime,
            rechargingEnergyPerSecond,
            wpts,
            wallet
        }
    }

    // TODO - Check the types
    async getBoosts(): Promise<Record<string, number>> {
        const { boosts } = await this.get()
        try {
            return JSON.parse(boosts)
        } catch (error) {
            let newBoosts = boosts.replaceAll("'", '')
            return JSON.parse(newBoosts)
        }
    }

    async getBoostLevel(boost: string) {
        const boosts = await this.getBoosts()
        return boosts[boost] ?? 0
    }

    async setBoostLevel(boost: string, level: number): Promise<Record<string, number>> {
        const boosts = await this.getBoosts()

        const newBoosts = { ...boosts, [boost]: Number(level) }

        await this.set({
            boosts: JSON.stringify(newBoosts)
        })

        return newBoosts
    }

    async getCompletedTasks(filter?: { category?: string }): Promise<Record<string, Array<number | string>>> {
        const { completedTasks } = await this.get()

        try {
            if (filter?.category) {
                return { [filter.category]: JSON.parse(completedTasks)[filter.category] }
            }

            return JSON.parse(completedTasks)
        } catch (error) {
            const newCompletedTasks = completedTasks.replaceAll("'", '')
            if (filter?.category) {
                return { [filter.category]: JSON.parse(newCompletedTasks)[filter.category] }
            }

            return JSON.parse(newCompletedTasks)
        }
    }

    async markTaskAsCompleted(category: string, id: string): Promise<void> {
        const tasks = await this.getCompletedTasks()

        if (!tasks[category]) {
            tasks[category] = []
        }

        tasks[category].push(id)

        await this.set({
            completedTasks: JSON.stringify(tasks)
        })
    }

    async getFriends(): Promise<users[]> {
        const friends = await this.prismaClient.users.findMany({
            where: {
                invitedTgId: this.userTgId
            }
        })

        return friends
    }

    async maybeUpLevel() {
        const { gold, level, discount, freeticket, wpts } = await this.get()
        const newLevel = await computeScore(gold, level, discount, freeticket)

        if (newLevel.level > level) {
            await this.set({
                level: newLevel.level,
                discount: newLevel.discount,
                freeticket: newLevel.freeticket,
                wpts: wpts + 500
            })
        }
    }
}

export default UserHelper
