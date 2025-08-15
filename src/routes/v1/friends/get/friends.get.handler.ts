import { FastifyReply } from 'fastify'

// utils
import UserHelper from '../../../../helpers/UserHelper.js'
import { getLaunchParams } from '../../../../utils/authorize.js'
import { responseObject } from '../../../../utils/responseUtils.js'

// schema
import { WydonRequest } from '../../headers.schema'

import { FriendsGetBodyType } from './friends.get.schema'
import axios from 'axios'
import { redisClient } from '../../../../helpers/db.js'

export async function friendsGetHandler(request: WydonRequest<FriendsGetBodyType>, reply: FastifyReply) {
    // const { isNew } = request.body;

    const user = getLaunchParams(request.headers['launch-params'])

    const userHelper = new UserHelper(user.id)
    const friendsUsernames = await userHelper.getFriends()

    reply.send(
        responseObject({
            numFriends: friendsUsernames.length,
            friends: friendsUsernames
        })
    )
}

export async function friendsGetReferralHandler(request: WydonRequest<FriendsGetBodyType>, reply: FastifyReply) {
    const user = getLaunchParams(request.headers['launch-params'])

    const cachedReferralCode = await redisClient.get(`referral:${user.id}`)
    if (cachedReferralCode) {
        reply.send(
            responseObject({
                referralCode: cachedReferralCode
            })
        )
    } else {
        const response = await axios.post(`${process.env.MLM_API_URL}/get-referral-url`, { userTgId: user.id })
        if (response.data.referralCode) {
            await redisClient.set(`referral:${user.id}`, response.data.referralCode)
            reply.send(
                responseObject({
                    referralCode: response.data.referralCode
                })
            )
        } else {
            await redisClient.set(`referral:${user.id}`, 'null')
            reply.send(
                responseObject({
                    referralCode: null
                })
            )
        }
    }
}
