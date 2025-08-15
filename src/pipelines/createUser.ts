import fs from 'fs'
import Parser from 'stream-json'
import StreamArray from 'stream-json/streamers/StreamArray'

import DatabaseHelper from '../helpers/DatabaseHelper'
import TasksHelper from '../helpers/TasksHelper'
import taskJson from './task.json'
// import userJson from './user.json'
import { getUnixTime } from '../utils/utils'

const jsonStream = fs.createReadStream('./user.json').pipe(Parser.parser()).pipe(StreamArray.streamArray())

const db = new DatabaseHelper()

const initTask = async () => {
    const tasksHelper = new TasksHelper()
    for (const item of taskJson) {
        await tasksHelper.createTask({
            // id: item.id,
            channelAddress: item.channelAddress,
            title: item.title,
            link: item.link,
            award: Number(item.award)
        })
    }
}
// initTask()

const unix = getUnixTime()
const initUser = async () => {
    let count = 0
    let data = []

    for await (const { key, value } of jsonStream) {
        count++
        data.push(value)

        if (count % 1_000 === 0) {
            console.log('create user ', count)
            await dumpUser(data)
            await new Promise((resolve) => setTimeout(resolve, 1100))
            data = []
            console.log('clear temp data')
        }
    }

    if (data.length) {
        console.log('create remain user', data.length)
        await dumpUser(data)
        await new Promise((resolve) => setTimeout(resolve, 5000))
        data = []
        console.log('clear temp data')
    }

    console.log('all done')
}
initUser()

function convertAndParse(str: string) {
    // Replace single quotes with double quotes and remove escaped double quotes inside
    const corrected = str.replaceAll(`'\"`, '"').replaceAll(`'"`, '')
    try {
        // Parse the corrected string as JSON
        const updatedJson = JSON.parse(corrected)
        return JSON.stringify(updatedJson)
    } catch (e) {
        console.error('Failed to parse string:', e)
        return null // Return null or some error indicator if parsing fails
    }
}

// console.log(JSON.stringify(convertAndParse("{'\"multiclick'\":2,'\"energy'\":1,'\"recharging'\":1}")))
// console.log(JSON.stringify(convertAndParse("{}")))

const dumpUser = async (users: any): Promise<void> => {
    const data = users.map((user: any) => {
        return {
            tgId: Number(user.tgid),
            level: 1,
            discount: 0,
            freeticket: 0,
            wallet: '',
            gold: 0,
            wpts: Number(user.wpts),
            usdt: 0,
            energyLeft: Number(user.dailyEnergy),
            dailyEnergy: Number(user.dailyEnergy),
            rechargingEnergyPerSecond: Number(user.rechargingEnergyPerSecond),
            lastRestoreEnergyTime: Number(user.lastRestoreEnergyTime),
            invitedTgId: user.invitedTgid ? Number(user.invitedTgid) : null,
            completedTasks: convertAndParse(user.completedTasks),
            boosts: convertAndParse(user.boosts),
            registerTime: Number(user.registerTime),
            lastActivityTime: Number(user.lastActivityTime),
            language: user.language,
            goldPerClick: Number(user.goldPerClick),
            autoclickEndTime: user.autoclickEndTime ? Number(user.autoclickEndTime) : null,
            username: user.username,
            type: 'RU',
            lastAutoclickTimeSec: user.lastAutoclickTimeSec ? Number(user.lastAutoclickTimeSec) : null
        }
    })

    try {
        await db.prismaClient.users.createMany({
            data: data
        })
    } catch (e) {
        console.log('Error in userUpdateQueue: ', e)
        console.log('------------------------------------')
    }
}

const updateUser = async () => {
    let count = 0

    for await (const { key, value } of jsonStream) {
        count++

        if (count % 1_000 === 0) {
            console.log('skip user ', count)
        }

        if (count > 484000) {
            console.log(value.tgid)
            await updatedumpUser(value)
        }
    }

    console.log('all done')
}
// updateUser()

const updatedumpUser = async (user: any): Promise<void> => {
    const copyUser = {
        tgId: Number(user.tgid),
        level: 1,
        discount: 0,
        freeticket: 0,
        wallet: '',
        gold: 0,
        wpts: Number(user.wpts),
        usdt: 0,
        energyLeft: 10000,
        dailyEnergy: 10000,
        rechargingEnergyPerSecond: 1,
        lastRestoreEnergyTime: unix,
        invitedTgId: Number(user.invitedTgid),
        completedTasks: user.completedTasks,
        boosts: user.boosts,
        registerTime: Number(user.registerTime),
        lastActivityTime: Number(user.lastActivityTime),
        language: user.language,
        goldPerClick: Number(user.goldPerClick),
        autoclickEndTime: user.autoclickEndTime ? Number(user.autoclickEndTime) : null,
        username: user.username,
        type: 'RU',
        lastAutoclickTimeSec: user.lastAutoclickTimeSec ? Number(user.lastAutoclickTimeSec) : null
    }

    try {
        await db.prismaClient.users.upsert({
            create: copyUser,
            update: copyUser,
            where: { tgId: BigInt(user.tgid) }
        })
        console.log('created or updated')
    } catch (e) {
        console.log('Error in userUpdateQueue: ', e)
        console.log('------------------------------------')
    }
}
