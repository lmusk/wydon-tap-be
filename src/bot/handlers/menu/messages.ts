import { ParseMode } from 'grammy/types'
import { Request, Response } from 'express'

import { bot, notifybot, Context } from '../..'
import SystemHelper from '../../../helpers/SystemHelper'
import { checkChannelSubscribe } from '../../../utils/telegram'
import { getAdminInline, getMenuInline } from '../../buttons'
import { config } from '../../../config'

const channels = [
    {
        name: 'X',
        link: 'https://x.com/x'
    }
]

const channelId = config.channelId || '';

const userChatIds: number[] = []

export const sendStartMessage = async (ctx: Context, editOld = false) => {
    if (ctx.chatId) userChatIds.push(ctx.chatId)
    ctx.session.writeMode = null
    ctx.session.payout = null
    ctx.session.task = null

    const text = ctx.t('menu')
    const other = {
        parse_mode: 'HTML' as ParseMode,
        reply_markup: getMenuInline(ctx),
        link_preview_options: {
            is_disabled: true
        }
    }

    try {
        if (editOld) {
            await ctx.editMessageText(text, other)
            await ctx.answerCallbackQuery()
            return
        }

        await ctx.reply(text, other)
    } catch (error) {
        console.error('Error on start message', error)

        try {
            await ctx.deleteMessage()
        } catch (error) { }

        try {
            await ctx.reply(text, other)
        } catch (error) { }
    }
}

export const sendCheckSubscribeMessage = async (ctx: Context) => {
    const userId = ctx.from?.id

    if (!userId) {
        return
    }

    for (const channel of channels) {
        if (channel.link) {
            const isMember = await checkChannelSubscribe(ctx.from.id, channel.link)
            if (!isMember) {
                return ctx.answerCallbackQuery({
                    text: ctx.t('no-subscribe-error'),
                    show_alert: true
                })
            }
        }
    }

    return sendStartMessage(ctx, true)
}

export const sendAdminMessage = async (ctx: Context) => {
    const userId = ctx.from?.id

    if (!userId) {
        return
    }

    const system = new SystemHelper()
    const isAdmin = await system.isAdmin(userId.toString())

    if (!isAdmin) {
        return
    }

    return ctx.reply('Admin panel', {
        reply_markup: getAdminInline()
    })
}

export const sendNotification = async (req: Request, res: Response) => {
    try {
        const { message, photoUrl, inlineButton } = req.body
        try {
            if (photoUrl && photoUrl !== '') {
                if (inlineButton) {
                    await notifybot.api.sendVideo(channelId, photoUrl, {
                        caption: message,
                        parse_mode: 'HTML',
                        reply_markup: {
                            inline_keyboard: [
                                [{ text: '⚡PLAY NOW ⚡', url: `${config.telegramBotUrl}` }] // Changed to URL button
                                // [{ text: '⚡PLAY NOW ⚡', url: `${config.appUrl}/flashes` }] // Changed to URL button
                            ]
                        }
                    });
                } else {
                    await notifybot.api.sendVideo(channelId, photoUrl, {
                        caption: message,
                        parse_mode: 'HTML',
                    })
                }
            } else {
                await notifybot.api.sendMessage(channelId, message, { parse_mode: 'HTML' })
            }
        } catch (error) {
            console.error(`Failed to send message`, error)
        }
        // }
        res.status(200).send(true)
    } catch (error) {
        console.log(error)
        res.status(500).json({ message: 'Interval Server Error!' })
    }
}

export const sendWinnerMessage = async (message: string, photoUrl: string, chatId: string) => {
    try {
        if (photoUrl && photoUrl !== '') {
            await bot.api.sendPhoto(Number(chatId), photoUrl, { caption: message, parse_mode: 'HTML' })
        } else {
            await bot.api.sendMessage(Number(chatId), message, { parse_mode: 'HTML' })
        }
    } catch (err) {
        // console.log(`Failed to send message to ${chatId}:`)
    }
}
