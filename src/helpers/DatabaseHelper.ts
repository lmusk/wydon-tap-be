import { PrismaClient } from '@prisma/client'
import { Redis } from 'ioredis'

// import getRedisClient from '../redis.js'

import { prismaClient, redisClient } from './db.js'

class DatabaseHelper {
    prismaClient: PrismaClient
    redisClient: Redis

    constructor() {
        this.prismaClient = prismaClient
        this.redisClient = redisClient
    }

    async closeConnections() {
        // await this.prismaClient.$disconnect()
        // await this.redisClient.quit()
    }

    connect() {
        // this.prismaClient = new PrismaClient()
        // this.redisClient = getRedisClient()
    }
}

export default DatabaseHelper
