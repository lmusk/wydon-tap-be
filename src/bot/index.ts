import { autoRetry } from '@grammyjs/auto-retry'
import { ConversationFlavor, conversations } from '@grammyjs/conversations'
import { I18n, I18nFlavor } from '@grammyjs/i18n'
import { run, sequentialize } from '@grammyjs/runner'
import { Bot, session, Context as BaseContext, SessionFlavor } from 'grammy'
import express, { Request, Response } from 'express'
import cors from 'cors'

import { config } from '../config'

import errorHandler from './error/errorHandler/index.js'
import menu from './handlers/menu/index.js'
import checkRegister from './middleware/checkRegister/index.js'
import { sendNotification } from './handlers/menu/messages'
import { job } from './utils/getTonPrice'
const app = express()

app.use(cors())
app.use(express.json())
const router = express.Router()

router.get('/health', (req: Request, res: Response) => {
    res.send(true)
})
router.post('/send-notification', sendNotification)

app.use(router)

// Define the session type
interface SessionData {
    writeMode: null
    payout: null
    task: null
    address: string
}

// Create a custom context type with the session
export type Context = BaseContext & SessionFlavor<SessionData> & ConversationFlavor & I18nFlavor

function getSessionKey(ctx: Omit<Context, 'session'>) {
    return ctx.chat?.id.toString()
}

const i18n = new I18n({
    defaultLocale: 'en',
    directory: `${process.cwd()}/src/bot/locales`
})

export const bot = new Bot<Context>(config.botAccessToken)
export const notifybot = new Bot<Context>(config.notifybotAccessToken)

const startBot = () => {
    bot.catch(errorHandler)
    bot.use(sequentialize(getSessionKey))
    bot.use(
        session({
            initial: () => ({
                writeMode: null,
                payout: null,
                task: null
            }),
            getSessionKey
        })
    )

    bot.use(conversations())
    bot.use(i18n)

    bot.api.config.use(autoRetry())

    bot.use(checkRegister)

    bot.use(menu)

    const runner = run(bot)

    job();

    runner.task()?.then(() => {
        console.log('Bot done processing!')
    })

    const stopRunner = () => {
        if (!runner.isRunning()) {
            throw new Error('Runner is not running')
        }

        return runner.stop()
    }

    process.once('SIGINT', () => {
        console.log('Stopping runner due to SIGINT')
        stopRunner().finally(() => process.exit(0))
    })

    process.once('SIGTERM', () => {
        console.log('Stopping runner due to SIGTERM')
        stopRunner().finally(() => process.exit(0))
    })

    process.on('uncaughtException', function (error: any) {
        console.log('\x1b[31m', 'uncaughtException: ', error, '\x1b[0m')
    })

    process.on('unhandledRejection', function (error: any, p: any) {
        console.log('\x1b[31m', 'unhandledRejection: ', error.message, '\x1b[0m')
    })
}

app.listen(process.env.BOT_PORT || 3001, () => {
    startBot()
    console.log(`Server listening on port ${process.env.BOT_PORT}`)
})
