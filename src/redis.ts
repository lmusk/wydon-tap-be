import Redis from 'ioredis'

import { config } from './config'

function getRedisClient(): Redis {
    return new Redis(config.redisConnectionString, {
        retryStrategy: (times) => {
            const delay = Math.min(times * 50, 2000)
            return delay
        },
        maxRetriesPerRequest: 3,
        enableOfflineQueue: true
    })
}

export default getRedisClient
