import dotenv from 'dotenv'
import { Bot } from 'grammy'

import { config } from '../config'

dotenv.config()
const bot = new Bot(config.botAccessToken)

export async function getUserInfo(tgId: string) {
    try {
        const chat = await bot.api.getChat(tgId)

        if (!chat || !chat['first_name'] || !chat['photo']) {
            return null
        }

        const name = chat['first_name'] ?? `Player #${tgId}`
        const photo = chat['photo']['small_file_id']

        return { name, photo }
    } catch (error) {
        console.error('Ошибка получения информации о пользователе:', error)
        return null
    }
}

export const getFileUrlById = async (fileId: string): Promise<string> => {
    const file = await bot.api.getFile(fileId)
    const filePath = file.file_path

    return `https://api.telegram.org/file/bot${config.botAccessToken}/${filePath}`
}

export const checkChannelSubscribe = async (userId: number, channelAddress: string): Promise<boolean> => {
    try {
        const member = await bot.api.getChatMember(channelAddress, userId)
        return member.status !== 'left'
    } catch (error) {
        //console.error(error);
        return false
    }
}
