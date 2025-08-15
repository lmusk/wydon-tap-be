import { PrismaClient } from '@prisma/client'

import getRedisClient from '../redis.js'

export const prismaClient = new PrismaClient()
export const redisClient = getRedisClient()
