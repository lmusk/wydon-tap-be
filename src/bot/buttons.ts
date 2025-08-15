import { InlineKeyboard } from 'grammy'

import { config } from '../config'

import { CALLBACK_CHECK_SUBSCRIBE, CALLBACK_MENU } from './callbackQueries'

import { Context } from './index.js'

export const getDefaultInline = (ctx: Context) => {
    return InlineKeyboard.from([[InlineKeyboard.text(ctx.t('button-menu'), CALLBACK_MENU)]])
}

export const getMenuInline = (ctx: Context) => {
    return InlineKeyboard.from([
        [InlineKeyboard.webApp('Play Wydon', config.appUrl)],
        [
            InlineKeyboard.url('Follow X', 'https://x.com/WydonOfficial'),
            InlineKeyboard.url('Join Wydon Channel', 'https://t.me/WydonOfficial')
        ],
        [
            InlineKeyboard.url(
                'Terms & Conditions',
                'https://telegra.ph/TERMS-AND-CONDITIONS-01-06-4'
            ),
            InlineKeyboard.url(
                'Privacy Policy',
                'https://telegra.ph/PRIVACY-POLICY-12-24-89'
            )
        ]
    ])
}

export const getChannelsInline = (ctx: Context, channels: { name: string; link: string }[]) => {
    const lines = []

    channels.forEach((channel) => {
        lines.push([InlineKeyboard.url(channel.name, channel.link)])
    })

    lines.push([InlineKeyboard.text(ctx.t('button-check-subscribe'), CALLBACK_CHECK_SUBSCRIBE)])

    return InlineKeyboard.from(lines)
}

export const getAdminInline = () => {
    const buttons = [[InlineKeyboard.webApp('Open', `${config.appUrl}/admin`)]]

    return InlineKeyboard.from(buttons)
}
