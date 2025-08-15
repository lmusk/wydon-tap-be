import dotenv from 'dotenv'
import invariant from 'tiny-invariant'

dotenv.config()

// Validate that all required environment variables are present
invariant(process.env.BOT_ACCESS_TOKEN, 'BOT_ACCESS_TOKEN is required')
invariant(process.env.NOTIFY_BOT_ACCESS_TOKEN, 'NOTIFY_BOT_ACCESS_TOKEN is required')
invariant(process.env.SERVER_PORT, 'SERVER_PORT is required')
invariant(process.env.APP_URL, 'APP_URL is required')
invariant(process.env.TELEGRAM_BOT_URL, 'TELEGRAM_BOT_URL is required')
invariant(process.env.PG_DATABASE_CONNECTION_STRING, 'PG_DATABASE_CONNECTION_STRING is required')
invariant(process.env.REDIS_CONNECTION_STRING, 'REDIS_CONNECTION_STRING is required')
invariant(process.env.SECRET_KEY,'SECRET_KEY is required')

const superAdmins = ['Tizz94', 'lin108_softvision', 'mrcsapz', 'iltumio', 'Giampetterson', 'Vecna_22']

export const config = {
    superUsers: superAdmins,
    botAccessToken: process.env.BOT_ACCESS_TOKEN,
    notifybotAccessToken: process.env.NOTIFY_BOT_ACCESS_TOKEN,
    serverPort: process.env.SERVER_PORT ? parseInt(process.env.SERVER_PORT) : 3000,
    appUrl: process.env.APP_URL,
    devEnv: process.env.APP_ENV === 'dev',
    telegramBotUrl: process.env.TELEGRAM_BOT_URL,
    pgDev: process.env.PG_DEV === 'true',
    pgDatabaseConnectionString: process.env.PG_DATABASE_CONNECTION_STRING,
    redisConnectionString: process.env.REDIS_CONNECTION_STRING,
    secretKey:process.env.SECRET_KEY,
    channelId: process.env.CHANNEL_ID,
    dashMaxLevel: Number(process.env.DASH_GAME_MAX_LEVEL)
} as const

// Type the config object
export type Config = typeof config
