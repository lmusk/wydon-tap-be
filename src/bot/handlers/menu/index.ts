import { Composer } from 'grammy'

import { Context } from '../..'
import { CALLBACK_CHECK_SUBSCRIBE, CALLBACK_MENU } from '../../callbackQueries'

import { sendAdminMessage, sendCheckSubscribeMessage, sendStartMessage } from './messages'

const menu = new Composer<Context>()

menu.command(['start', 'menu'], async (ctx) => sendStartMessage(ctx, false))

menu.callbackQuery([CALLBACK_MENU], async (ctx) => sendStartMessage(ctx, true))

menu.callbackQuery([CALLBACK_CHECK_SUBSCRIBE], (ctx) => sendCheckSubscribeMessage(ctx))

menu.command(['admin'], (ctx) => sendAdminMessage(ctx))

export default menu
