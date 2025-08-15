import { NextFunction } from 'grammy'
import axios from 'axios'

import { Context } from '../..'
import UserHelper from '../../../helpers/UserHelper'
import { getBotLanguage } from '../../utils/botUtils'

const REFERRAL_BONUS = 1000

async function checkRegister(ctx: Context, next: NextFunction) {
    try {
        console.log(ctx.message, 'new user opned app')

        if (!ctx.from || !ctx.from.id) {
            await next()
            return
        }

        let inviteLink = null
        if (ctx.message && ctx.message.text) {
            const inviteLinkMatch = ctx.message.text.match(/start (.+)/)
            if (inviteLinkMatch && inviteLinkMatch[1]) {
                inviteLink = inviteLinkMatch[1]
            }
        }

        const user = new UserHelper(ctx.from.id)
        const isRegistered = await user.isRegistered()
        const username = ctx.from?.username ?? 'User'

        console.log('isRegistered:', isRegistered)

        if (!isRegistered) {
            const lang = getBotLanguage(ctx)

            let referralId: string | null = null
            let referralType: string | null = null
            let invitedId: string | null = ''
            if (inviteLink) {
                referralId = inviteLink.split('_')[1] || null
                referralType = inviteLink.split('_')[0] || null
            }
            if (referralType) {
                if (referralType === 'u') {
                    const saveDataToMLM = await axios.post(`${process.env.MLM_API_URL}/saveInvitedUserData`, {
                        referralId: referralId,
                        userTgId: ctx.from.id,
                        username: username === 'User' ? `User-${ctx.from.id}` : username
                    })

                    invitedId = saveDataToMLM.data.tgId
                } else {
                    invitedId = referralId
                }
            }
            
            if (invitedId) {
                const invitedUser = new UserHelper(Number(invitedId))
                if (await invitedUser.isRegistered()) {
                    if (Number(invitedId) !== ctx.from.id) {
                        await user.register(Number(invitedId), lang, username)
                        await invitedUser.addWPTS(REFERRAL_BONUS)
                    }
                } else {
                    await user.register(null, lang, username)
                }
            } else {
                await user.register(null, lang, username)
            }

            await next()
            return
        } else {
            try {
                if (username !== 'User') {
                    await user.set({ username: username })
                }
            } catch (error) {
                console.error(error)
            }
        }

        await next()
    } catch (error) {
        console.error(error)

        try {
            await next()
        } catch (e) {
            console.error(e)
        }
    }
}

export default checkRegister
