import { FastifyReply } from 'fastify'

import { config } from '../config.js'
import SystemHelper from '../helpers/SystemHelper.js'
import UserHelper from '../helpers/UserHelper.js'
import { WydonRequest } from '../routes/v1/headers.schema.js'

import { responseObject } from './responseUtils.js'
import { checkHash, getUnixTime } from './utils.js'

export const getLaunchParams = (rawParams: string): any => {
    const searchParams = new URLSearchParams(rawParams)

    let user = ''
    searchParams.forEach((value, key) => {
        if (key === 'user') {
            user = value
        }
    })

    try {
        return JSON.parse(user)
    } catch (error) {
        console.error(error)
        return null
    }
}

export const getLaunchParamsByRequest = (request: any): any => {
    const rawParams = request.headers['launch-params']
    return getLaunchParams(rawParams)
}

export const authorize = async (request: any, reply: any, done: any, fastify: any) => {
    if (
        ['/v1/telegramFile/:fileId', '/v1/file/:filename', '/v1/xrocket/listener'].includes(
            request.routeOptions.config.url
        )
    ) {
        done()
        return
    }

    if (!request.headers['launch-params']) {
        reply.code(401).send(responseObject('invalid launch params', false))
        done()
        return
    }

    try {
        const rawParams = request.headers['launch-params']

        // todo
        // if (!checkHash(rawParams, process.env.BOT_ACCESS_TOKEN)) {
        //     reply.code(401).send(responseObject("invalid signature", false));
        //     done();
        //     return;
        // }

        const launchParams = getLaunchParamsByRequest(request)

        const user = new UserHelper(launchParams.id, fastify)
        // const isRegistered = await user.isRegistered();

        // if (!isRegistered) {
        //   // TODO
        //   //   await user.register(null, "ru"); // todo
        // }
    } catch (error) {
        console.error(error)
        reply.code(401).send(responseObject('auth error', false))
    }

    done()
}

export const socketAuth = async (params: string, userId: string, fastify: any): Promise<string | true> => {
    try {
        if (!checkHash(params, config.botAccessToken)) {
            return 'invalid signature'
        }

        const launchParams = getLaunchParams(params)

        if (userId !== launchParams['id']) {
            return 'invalid id'
        }

        // const searchParams = new URLSearchParams(params)
        // todo
        // if (getUnixTime() - Number(searchParams.get('auth_date')) > (3600 * 24)) {
        //     return "old signature";
        // }

        const user = new UserHelper(launchParams.id, fastify)
        const isRegistered = await user.isRegistered()
        if (!isRegistered) {
            //await user.register(null, 'ru'); // todo
            return 'no register'
        }

        return true
    } catch (error: any) {
        return error.message;
    }
}

export const isAdmin = async (request: WydonRequest<{}>, reply: FastifyReply) => {
    try {
        const user = getLaunchParams(request.headers['launch-params'])
        const systemHelper = new SystemHelper()
        const isAdmin = await systemHelper.isAdmin(user.id)
        if (!isAdmin) {
            return reply.code(401).send(responseObject('not permissions', false))
        }
    } catch (error) {
        return reply.code(401).send(responseObject('invalid launch params', false))
    }
}
